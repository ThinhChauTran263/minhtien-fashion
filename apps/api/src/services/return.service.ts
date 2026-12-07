import { Prisma, ReturnStatus, ReturnType } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../middlewares/error.middleware";
import { toVND, prorate, roundHalfEven } from "../utils/money";
import { isUniqueViolationOn } from "../utils/slug";
import { emailService } from "./email.service";
import { emailQueueService } from "./email-queue.service";
import { stockService } from "./stock.service";
import { cacheService } from "./cache.service";
import { refundOrderValue } from "./order.service";

interface CreateReturnInput {
  orderId: string;
  type: ReturnType;
  reason: string;
  description?: string;
  images?: string[];
  items: Array<{ orderItemId: string; quantity: number; newSize?: string; newColor?: string }>;
}

// QC grading cho từng item trả về
export interface QcGradeItem {
  orderItemId: string;
  variantId: string;
  quantity: number;
  grade: "A" | "B" | "C";
  note?: string;
}

function generateReturnCode() {
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `RT-${year}-${suffix}`;
}

// F3: bản ghi hoàn tiền đối soát được — append vào adminNote, không ghi đè note cũ của admin
function appendRefundNote(prev: string | null | undefined, line: string) {
  return prev ? `${prev}\n${line}` : line;
}

function returnEmailHtml(title: string, message: string, code: string) {
  return `<div style="font-family:Arial,sans-serif;line-height:1.5"><h2>${title}</h2><p>${message}</p><p><strong>Ma yeu cau:</strong> ${code}</p></div>`;
}

export const returnService = {
  async createReturnRequest(userId: string, data: CreateReturnInput) {
    // F4: bọc tx + lock order row để 2 request đồng thời không cùng pass validate.
    // F25: mã RT-... random có thể đụng unique → retry cả tx tối đa 5 lần
    // (retry trong cùng tx dính "transaction aborted" của Postgres nên phải retry từ ngoài);
    // vẫn P2002 thì 400 đúng nghĩa thay vì 500.
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const request = await prisma.$transaction(async (tx) => {
          const [locked] = await tx.$queryRaw<
            Array<{ id: string }>
          >`SELECT id FROM "Order" WHERE id = ${data.orderId} FOR UPDATE`;
          if (!locked) throw new AppError("Don hang khong hop le hoac chua giao", 400);

          const order = await tx.order.findFirst({
            where: { id: data.orderId, userId, status: "DELIVERED" },
            include: { items: true, user: { select: { email: true, name: true } } },
          });
          if (!order) throw new AppError("Don hang khong hop le hoac chua giao", 400);

          const deliveredAt = order.deliveredAt ?? order.updatedAt;
          const daysSince = (Date.now() - deliveredAt.getTime()) / 86400000;
          if (daysSince > 7) throw new AppError("Da qua 7 ngay, khong the doi tra", 400);

          // F4: cộng dồn qty đã request ở các yêu cầu chưa xong theo từng orderItemId
          const openRequests = await tx.returnRequest.findMany({
            where: { orderId: order.id, status: { notIn: ["REJECTED", "COMPLETED", "REFUNDED"] } },
            select: { items: true },
          });
          const requestedQty = new Map<string, number>();
          for (const r of openRequests) {
            const items = (r.items as Array<{ orderItemId?: string; quantity?: number }>) ?? [];
            for (const it of items) {
              if (it?.orderItemId && Number.isFinite(it.quantity)) {
                requestedQty.set(it.orderItemId, (requestedQty.get(it.orderItemId) ?? 0) + (it.quantity as number));
              }
            }
          }

          const itemById = new Map(order.items.map((item) => [item.id, item]));
          for (const item of data.items) {
            const orderItem = itemById.get(item.orderItemId);
            const already = requestedQty.get(item.orderItemId) ?? 0;
            if (!orderItem || item.quantity < 1 || item.quantity + already > orderItem.quantity) {
              throw new AppError("San pham doi tra khong hop le", 400);
            }
          }

          // F24 policy hoàn trả khi trả 1 phần (PARTIAL):
          // - Tiền hàng: hoàn theo prorate Largest Remainder (tổng khớp chính xác).
          // - Phí ship: KHÔNG hoàn (đã phát sinh vận chuyển lúc giao).
          // - Điểm/giftcard/voucher: KHÔNG tự hoàn theo tỉ lệ — cần ledger + policy riêng,
          //   admin đối soát tay qua bản ghi [HOAN-TIEN] trong adminNote.
          // Trả toàn phần (FULL, type RETURN): xem processRefund (hoàn điểm/giftcard/voucher).
          const returnLines = data.items.map((item) => {
            const orderItem = itemById.get(item.orderItemId)! as any;
            return {
              gross: toVND(orderItem.price) * item.quantity,
              discountExact: (toVND(orderItem.discountAllocated ?? 0) * item.quantity) / orderItem.quantity,
            };
          });
          const totalDiscount = roundHalfEven(returnLines.reduce((s, l) => s + l.discountExact, 0));
          const discountShares = prorate(
            totalDiscount,
            returnLines.map((l) => l.gross)
          );
          const refundAmount = returnLines.reduce((sum, l, i) => sum + Math.max(0, l.gross - discountShares[i]), 0);

          return tx.returnRequest.create({
            data: {
              code: generateReturnCode(),
              orderId: order.id,
              userId,
              type: data.type,
              reason: data.reason,
              description: data.description,
              images: data.images ?? [],
              items: data.items as Prisma.InputJsonValue,
              refundAmount: data.type === "RETURN" ? refundAmount : undefined,
            },
            include: { order: true, user: { select: { id: true, email: true, name: true } } },
          });
        });

        if (request.user?.email) {
          await emailQueueService.sendGeneric(
            request.user.email,
            `Minh Tien Fashion da nhan yeu cau doi tra ${request.code}`,
            returnEmailHtml("Da nhan yeu cau doi tra", "Chung toi se kiem tra va phan hoi trong thoi gian som nhat.", request.code)
          );
        }

        return request;
      } catch (err) {
        if (isUniqueViolationOn(err, "code")) {
          if (attempt === 4) throw new AppError("Đã có yêu cầu cho đơn này", 400);
          continue;
        }
        throw err;
      }
    }
    throw new AppError("Đã có yêu cầu cho đơn này", 400);
  },

  async getMyReturns(userId: string) {
    return prisma.returnRequest.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { order: { select: { code: true, total: true, status: true } } },
    });
  },

  async getReturnByCode(code: string, userId?: string, isAdmin = false) {
    const request = await prisma.returnRequest.findUnique({
      where: { code },
      include: {
        order: { include: { items: true } },
        user: { select: { id: true, email: true, name: true } },
      },
    });
    if (!request) throw new AppError("Yeu cau doi tra khong ton tai", 404);
    if (!isAdmin && request.userId !== userId) throw new AppError("Khong co quyen xem yeu cau nay", 403);
    return request;
  },

  async getAllReturns(status?: ReturnStatus, page?: number, limit?: number) {
    // F26: cap phòng thủ ở service (route đã validate + cap 100).
    const take = limit && limit > 0 ? Math.min(limit, 100) : undefined;
    const skip = take ? ((page && page > 0 ? page : 1) - 1) * take : undefined;
    return prisma.returnRequest.findMany({
      where: status ? { status } : undefined,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        order: { select: { id: true, code: true, total: true, items: true } },
        user: { select: { id: true, email: true, name: true } },
      },
    });
  },

  async updateReturnStatus(id: string, status: ReturnStatus, adminNote?: string) {
    const request = await prisma.returnRequest.findUnique({ where: { id }, include: { user: { select: { email: true } } } });
    if (!request) throw new AppError("Khong tim thay", 404);

    // Block backwards status updates if money/stock already processed
    if (request.refundProcessed && status !== "REFUNDED" && status !== "COMPLETED") {
      throw new AppError("Không thể lùi trạng thái vì đơn đã được hoàn tiền và xử lý kho.", 400);
    }

    const updatedRequest = await prisma.returnRequest.update({
      where: { id },
      data: { status, adminNote },
      include: { user: { select: { email: true } } },
    });

    if (status === "APPROVED" || status === "REFUNDED" || status === "COMPLETED") {
      const message = status === "APPROVED"
        ? "Yeu cau da duoc duyet. Vui long gui san pham con tem mac, chua giat va hoa don ve Minh Tien Fashion."
        : status === "REFUNDED"
          ? "Yeu cau hoan tien dang duoc xu ly."
          : "Yeu cau doi tra da hoan tat.";
      await emailQueueService.sendGeneric(
        request.user.email,
        `Cap nhat yeu cau doi tra ${request.code}`,
        returnEmailHtml("Cap nhat yeu cau doi tra", message, request.code)
      );
    }

    return updatedRequest;
  },

  /**
   * QC kiểm định hàng trả về — IDEMPOTENT qua flag stockProcessed.
   * Luồng: RECEIVED → INSPECTING → (gọi hàm này) → REFUNDED/COMPLETED
   *
   * Grade A: nhập lại kho bán (stock tăng)
   * Grade B: nhập kho outlet (outletStock tăng)
   * Grade C: tiêu huỷ (chỉ ghi ledger, không nhập kho)
   */
  async processQcInspection(id: string, grades: QcGradeItem[]) {
    return prisma.$transaction(async (tx) => {
      // Lock row để idempotent
      const [request] = await tx.$queryRaw<
        Array<{ id: string; stockProcessed: boolean; status: string; orderId: string }>
      >`SELECT id, "stockProcessed", status, "orderId" FROM "ReturnRequest" WHERE id = ${id} FOR UPDATE`;

      if (!request) throw new AppError("Yeu cau doi tra khong ton tai", 404);

      // Idempotent: đã xử lý rồi thì skip
      if (request.stockProcessed) {
        return tx.returnRequest.findUnique({ where: { id } });
      }

      if (request.status !== "RECEIVED" && request.status !== "INSPECTING") {
        throw new AppError("Chi xu ly QC khi hang da nhan ve kho (RECEIVED/INSPECTING)", 400);
      }

      // F13: không tin variantId/quantity do client gửi — đối chiếu với
      // request.items + orderItems (map orderItemId→variantId); tổng qty QC
      // theo từng orderItemId phải khớp đúng số đã yêu cầu, lệch → 400.
      if (!Array.isArray(grades) || grades.length === 0) {
        throw new AppError("Cần ít nhất 1 item QC", 400);
      }
      const full = await tx.returnRequest.findUnique({
        where: { id },
        select: { items: true, orderId: true },
      });
      if (!full) throw new AppError("Yeu cau doi tra khong ton tai", 404);
      const requestedItems = (full.items as Array<{ orderItemId?: string; quantity?: number }>) ?? [];
      const requestedQty = new Map<string, number>();
      for (const it of requestedItems) {
        if (!it?.orderItemId || !Number.isInteger(it.quantity) || (it.quantity as number) < 1) {
          throw new AppError("Du lieu yeu cau doi tra khong hop le", 400);
        }
        requestedQty.set(it.orderItemId, (requestedQty.get(it.orderItemId) ?? 0) + (it.quantity as number));
      }
      const dbOrderItems = await tx.orderItem.findMany({ where: { orderId: full.orderId } });
      const dbItemById = new Map(dbOrderItems.map((o) => [o.id, o]));
      const gradedQty = new Map<string, number>();
      for (const g of grades) {
        const need = requestedQty.get(g?.orderItemId);
        const dbItem = g ? dbItemById.get(g.orderItemId) : undefined;
        if (need === undefined || !dbItem) {
          throw new AppError(`Item QC ${g?.orderItemId} khong thuoc yeu cau nay`, 400);
        }
        if (!g.variantId || g.variantId !== dbItem.variantId) {
          throw new AppError(`Variant QC cua item ${g.orderItemId} khong khop don hang`, 400);
        }
        if (!Number.isInteger(g.quantity) || g.quantity < 1) {
          throw new AppError(`So luong QC cua item ${g.orderItemId} khong hop le`, 400);
        }
        if (g.grade !== "A" && g.grade !== "B" && g.grade !== "C") {
          throw new AppError(`Grade không hợp lệ: ${g.grade}. Chỉ chấp nhận A/B/C`, 400);
        }
        gradedQty.set(g.orderItemId, (gradedQty.get(g.orderItemId) ?? 0) + g.quantity);
      }
      for (const [orderItemId, need] of requestedQty) {
        if ((gradedQty.get(orderItemId) ?? 0) !== need) {
          throw new AppError(
            `So luong QC item ${orderItemId} (${gradedQty.get(orderItemId) ?? 0}) khong khop so yeu cau (${need})`,
            400
          );
        }
      }

      // Xử lý từng item theo grade (dùng variantId từ DB, không dùng client gửi lên)
      for (const item of grades) {
        const variantId = dbItemById.get(item.orderItemId)!.variantId;
        switch (item.grade) {
          case "A":
            await stockService.restockReturnA(tx, variantId, item.quantity, id);
            break;
          case "B":
            await stockService.returnBOutlet(tx, variantId, item.quantity, id);
            break;
          case "C":
            await stockService.writeOff(tx, variantId, item.quantity, id);
            break;
        }
      }

      // Cập nhật return request
      const updated = await tx.returnRequest.update({
        where: { id },
        data: {
          status: "INSPECTING",
          stockProcessed: true,
          qcResults: grades as unknown as Prisma.InputJsonValue,
        },
        include: { user: { select: { email: true } } },
      });
      return { updated, slugs: Array.from(new Set(dbOrderItems.map((o) => o.productSlug).filter(Boolean))) };
    }).then(async (res) => {
      if (res && "updated" in res) {
        if (res.slugs.length > 0) {
          await cacheService.del(...res.slugs.map(cacheService.keys.productBySlug));
        }
        return res.updated;
      }
      return res;
    });
  },

  /**
   * Hoàn tiền — CHỈ cho phép sau khi QC đã xong (stockProcessed = true).
   * IDEMPOTENT qua flag refundProcessed.
   */
  async processRefund(id: string, qcGrades?: QcGradeItem[]) {
    return prisma.$transaction(async (tx) => {
      const [request] = await tx.$queryRaw<
        Array<{ id: string; stockProcessed: boolean; refundProcessed: boolean; orderId: string; status: string }>
      >`SELECT id, "stockProcessed", "refundProcessed", "orderId", status FROM "ReturnRequest" WHERE id = ${id} FOR UPDATE`;

      if (!request) throw new AppError("Yeu cau doi tra khong ton tai", 404);

      // Idempotent
      if (request.refundProcessed) {
        if (request.status !== "REFUNDED" && request.status !== "COMPLETED") {
          return tx.returnRequest.update({
            where: { id },
            data: { status: "REFUNDED" },
          });
        }
        return tx.returnRequest.findUnique({ where: { id } });
      }

      if (!request.stockProcessed) {
        const fullRequest = await tx.returnRequest.findUnique({
          where: { id },
          include: { order: { include: { items: true } } },
        });
        if (!fullRequest) throw new AppError("Yeu cau doi tra khong ton tai", 404);

        const returnItems = (fullRequest.items as any) || [];
        const orderItemMap = new Map(fullRequest.order.items.map((item) => [item.id, item]));

        const grades: QcGradeItem[] = [];
        for (const item of returnItems) {
          let orderItem = orderItemMap.get(item.orderItemId);
          if (!orderItem && item.orderItemProductSlug) {
            orderItem = Array.from(orderItemMap.values()).find((o: any) => o.productSlug === item.orderItemProductSlug);
            if (orderItem) item.orderItemId = orderItem.id;
          }
          if (!orderItem) throw new AppError(`San pham don hang ${item.orderItemId || item.orderItemProductSlug} khong ton tai`, 400);

          // Lấy grade được truyền lên, hoặc tự động xác định dựa trên lý do
          let grade: "A" | "B" | "C" = "A";
          let note = "Kiem dinh tu dong";

          const provided = qcGrades?.find((g) => g.orderItemId === item.orderItemId);
          if (provided && provided.grade !== "A" && provided.grade !== "B" && provided.grade !== "C") {
            throw new AppError(`Grade không hợp lệ: ${provided.grade}. Chỉ chấp nhận A/B/C`, 400);
          }
          if (provided) {
            grade = provided.grade;
            note = provided.note || "Kiem dinh tu giao dien admin";
          } else {
            // Nếu không truyền lên, tự động check lý do đổi trả
            const reasonLower = (fullRequest.reason || "").toLowerCase();
            const descLower = (fullRequest.description || "").toLowerCase();
            if (
              reasonLower.includes("lỗi") || reasonLower.includes("hỏng") || reasonLower.includes("rách") || reasonLower.includes("bẩn") ||
              descLower.includes("lỗi") || descLower.includes("hỏng") || descLower.includes("rách") || descLower.includes("bẩn")
            ) {
              grade = "C";
              note = "Tu dong kiem dinh Grade C do san pham loi/hong";
            } else {
              note = "Tu dong kiem dinh Grade A do hang binh thuong";
            }
          }

          // Gọi stock service xử lý tồn kho tương ứng với grade
          if (grade === "A") {
            await stockService.restockReturnA(tx, orderItem.variantId, item.quantity, id);
          } else if (grade === "B") {
            await stockService.returnBOutlet(tx, orderItem.variantId, item.quantity, id);
          } else if (grade === "C") {
            await stockService.writeOff(tx, orderItem.variantId, item.quantity, id);
          }

          grades.push({
            orderItemId: item.orderItemId,
            variantId: orderItem.variantId,
            quantity: item.quantity,
            grade,
            note,
          });
        }

        // Cập nhật trạng thái stockProcessed và qcResults
        await tx.returnRequest.update({
          where: { id },
          data: {
            stockProcessed: true,
            qcResults: grades as unknown as Prisma.InputJsonValue,
          },
        });
      }

      // F3: phân biệt full/partial theo tổng qty; EXCHANGE không đụng paymentStatus.
      // Bản ghi hoàn tiền đối soát được append vào adminNote.
      const fullRequest = await tx.returnRequest.findUnique({
        where: { id },
        include: { order: { include: { items: true } } },
      });
      if (!fullRequest) throw new AppError("Yeu cau doi tra khong ton tai", 404);

      const returnItems = (fullRequest.items as any) || [];
      const returnedQty = returnItems.reduce((s: number, it: any) => s + (Number(it?.quantity) || 0), 0);
      const orderQty = fullRequest.order.items.reduce((s, it) => s + it.quantity, 0);
      const isFullReturn = returnedQty >= orderQty && orderQty > 0;
      const refundTotal = toVND(fullRequest.refundAmount);

      // F24 policy: PARTIAL chỉ hoàn tiền hàng (ship/điểm/giftcard giữ nguyên, đối soát tay);
      // FULL hoàn thêm điểm/giftcard/voucher qua refundOrderValue, tiền gateway đối soát tay.
      const policyTag = isFullReturn
        ? "FULL: diem/giftcard/voucher tu dong hoan (neu co); tien gateway doi soat tay"
        : "PARTIAL: chi hoan tien hang; ship/diem/giftcard giu nguyen, doi soat tay";
      const refundNote =
        `[HOAN-TIEN] ${fullRequest.code}` +
        ` | so tien: ${refundTotal} VND` +
        ` | kenh: ${fullRequest.order.paymentMethod}` +
        ` | ${isFullReturn ? "FULL" : "PARTIAL"}` +
        ` | doi soat theo paymentRef don ${fullRequest.order.code}` +
        ` | ${policyTag}`;

      if (fullRequest.type === "EXCHANGE") {
        // Đổi size/màu: không đụng paymentStatus, giữ nguyên status đơn
        await tx.returnRequest.update({
          where: { id },
          data: {
            status: "COMPLETED",
            refundProcessed: true,
            adminNote: appendRefundNote(fullRequest.adminNote, `${refundNote} | EXCHANGE: khong hoan tien`),
          },
        });
        return tx.returnRequest.findUnique({ where: { id } });
      }

      if (isFullReturn) {
        await tx.order.update({
          where: { id: request.orderId },
          data: { paymentStatus: "REFUNDED", status: "RETURNED" },
        });
        // F24: FULL → hoàn điểm/gift card/voucher đã dùng lúc checkout (idempotent, chung helper với hủy đơn).
        await refundOrderValue(tx, {
          id: fullRequest.order.id,
          userId: fullRequest.order.userId,
          pointsUsed: fullRequest.order.pointsUsed,
          voucherId: fullRequest.order.voucherId,
        });
      }
      // Partial: giữ nguyên status + paymentStatus của đơn (refundAmount đã lưu lúc tạo request)

      return tx.returnRequest.update({
        where: { id },
        data: {
          status: "REFUNDED",
          refundProcessed: true,
          adminNote: appendRefundNote(fullRequest.adminNote, refundNote),
        },
      });
    });
  },
};
