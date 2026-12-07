"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Banknote,
  Check,
  CreditCard,
  Gift,
  Lock,
  MapPin,
  QrCode,
  ShieldCheck,
  TicketPercent,
  Truck,
  Wallet,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  giftCardApi,
  loyaltyApi,
  orderApi,
  paymentApi,
  shippingApi,
  userApi,
  voucherApi,
} from "@/lib/api";
import { getPreferredVoucher } from "@/components/layout/campaign-ribbon";
import { useCartStore } from "@/stores/cart-store";
import { useAuthStore } from "@/stores/auth-store";
import { cn, formatPrice } from "@/lib/utils";
import { Combobox } from "@/components/ui/combobox";
import { Reveal } from "@/components/motion/reveal";
import { OrderSummary } from "@/components/cart/order-summary";
import { CheckoutSteps } from "@/components/cart/checkout-steps";
import { AddressSelect } from "@/components/checkout/address-select";

interface PublicVoucher {
  id: string;
  code: string;
  title: string;
  description: string;
  type: "PERCENT" | "FIXED" | "FREE_SHIPPING";
  value: number;
  minOrder: number;
  maxDiscount: number | null;
  remainingUses: number | null;
  formulaVi: string;
  formulaEn: string;
}

interface ValidatedVoucher {
  code: string;
  title: string;
  type: "PERCENT" | "FIXED" | "FREE_SHIPPING";
  discountAmount: number;
  shippingDiscount: number;
  totalSavings: number;
  isFreeShip: boolean;
  formulaVi: string;
  formulaEn: string;
}

function estimateVoucherSavings(v: PublicVoucher, subtotal: number, shippingFee: number): number {
  if (v.minOrder > 0 && subtotal < v.minOrder) return 0;
  if (v.type === "PERCENT") {
    const raw = Math.round((subtotal * v.value) / 100);
    return Math.min(v.maxDiscount ? Math.min(raw, v.maxDiscount) : raw, subtotal);
  }
  if (v.type === "FIXED") return Math.min(v.value, subtotal);
  return shippingFee;
}

const PAYMENT_ICONS: Record<string, typeof Banknote> = {
  COD: Banknote,
  VNPAY: CreditCard,
  MOMO: Wallet,
  BANK_TRANSFER: QrCode,
};

const GUEST_TOKEN_STORAGE = "mtf-guest-order-tokens";

const MONOGRAM_PLACEMENTS = {
  chest: "Ngực trái",
  cuff: "Cổ tay áo",
  collar: "Gáy cổ",
} as const;

const MONOGRAM_FONTS = {
  serif: "Couture Serif",
  classic: "Maison Classic",
  mono: "Atelier Mono",
} as const;

function sanitizeMonogramText(raw: string): string {
  return raw
    .replace(/[^A-Za-zÀ-ỹ0-9.\s]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 6)
    .toUpperCase();
}

function buildOrderNoteWithMonograms(
  rawNote: string,
  cartItems: ReturnType<typeof useCartStore.getState>["items"]
): string | undefined {
  const cleanUserNote = rawNote.trim();
  const monogramItems = cartItems.filter((item) => sanitizeMonogramText(item.monogram?.text ?? ""));

  if (monogramItems.length === 0) {
    return cleanUserNote || undefined;
  }

  // Avoid duplicating [Atelier Monogram] if user already included it manually
  if (cleanUserNote.includes("[Atelier Monogram]")) {
    return cleanUserNote.slice(0, 500);
  }

  const lines = monogramItems.map((item) => {
    const m = item.monogram!;
    const initials = sanitizeMonogramText(m.text);
    const placement = MONOGRAM_PLACEMENTS[m.placement] ?? m.placement;
    const font = MONOGRAM_FONTS[m.font] ?? m.font;
    return `${item.productName} (${item.size}/${item.color}): "${initials}" · ${placement} · ${font} · Chỉ ${m.colorName}`;
  });

  const monogramBlock = `[Atelier Monogram] ${lines.join("; ")}`;
  const combined = cleanUserNote ? `${cleanUserNote}\n${monogramBlock}` : monogramBlock;
  return combined.slice(0, 500);
}

function saveGuestOrderToken(code: string, token?: string) {
  if (!token || typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(GUEST_TOKEN_STORAGE);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    map[code] = token;
    localStorage.setItem(GUEST_TOKEN_STORAGE, JSON.stringify(map));
  } catch {
    // Ignore storage failures in private browsing.
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const t = useTranslations("checkout");
  const isEn = useLocale() === "en";

  const { items, getTotal, clear } = useCartStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const subtotal = getTotal();

  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);

  const [form, setForm] = useState({
    format: "NEW" as "NEW" | "OLD",
    shippingName: "",
    shippingPhone: "",
    province: "",
    district: "",
    ward: "",
    provinceId: undefined as number | undefined,
    districtId: undefined as number | undefined,
    wardCode: undefined as string | undefined,
    street: "",
    paymentMethod: "COD" as "COD" | "VNPAY" | "MOMO" | "BANK_TRANSFER",
    note: "",
    addressType: "HOME" as "HOME" | "OFFICE",
  });

  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | "new">("new");

  const [provinces, setProvinces] = useState<any[]>([]);
  const [wards, setWards] = useState<any[]>([]);

  const [shippingFee, setShippingFee] = useState<number>(subtotal >= 500_000 ? 0 : 30_000);
  const [estimatedDays, setEstimatedDays] = useState<number>(3);
  const [shippingSource, setShippingSource] = useState<"ghn" | "fallback">("fallback");
  const [calculatingShip, setCalculatingShip] = useState(false);

  const [voucherInput, setVoucherInput] = useState("");
  const [voucherCode, setVoucherCode] = useState<string | null>(null);
  const [publicVouchers, setPublicVouchers] = useState<PublicVoucher[]>([]);
  const [appliedVoucher, setAppliedVoucher] = useState<ValidatedVoucher | null>(null);
  const [validatingVoucher, setValidatingVoucher] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  const [giftCardInput, setGiftCardInput] = useState("");
  const [appliedGiftCard, setAppliedGiftCard] = useState<{
    code: string;
    balance: number;
  } | null>(null);
  const [checkingGiftCard, setCheckingGiftCard] = useState(false);

  const [pointsBalance, setPointsBalance] = useState(0);
  const [pointsToUse, setPointsToUse] = useState(0);

  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [orderRedirecting, setOrderRedirecting] = useState(false);

  const idempotencyKeyRef = useRef<string>("");
  const getOrCreateIdempotencyKey = () => {
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
    return idempotencyKeyRef.current;
  };

  useEffect(() => {
    idempotencyKeyRef.current = "";
  }, [items, voucherCode, appliedGiftCard?.code, pointsToUse, form.paymentMethod, selectedAddressId]);

  useEffect(() => {
    setMounted(true);
    userApi
      .getProvinces()
      .then((res) => setProvinces(res.data?.data || []))
      .catch(() => {});

    userApi
      .getAddresses()
      .then((res) => {
        const addrs = res.data?.data || [];
        setSavedAddresses(addrs);
        if (addrs.length > 0) {
          const def = addrs.find((a: any) => a.isDefault) || addrs[0];
          setSelectedAddressId(def.id);
        }
      })
      .catch(() => {});

    voucherApi
      .getPublic()
      .then((res) => {
        const list: PublicVoucher[] = res.data?.data || [];
        setPublicVouchers(list);
      })
      .catch(() => {});

    const saved = getPreferredVoucher();
    if (saved) {
      setVoucherInput(saved);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setPointsBalance(0);
      setPointsToUse(0);
      return;
    }
    loyaltyApi
      .getBalance()
      .then((res) => {
        const bal = Number(res.data?.data?.balance ?? res.data?.data ?? 0);
        if (Number.isFinite(bal) && bal > 0) setPointsBalance(bal);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    if (form.format === "NEW" && form.provinceId) {
      userApi
        .getWardsByProvince(form.provinceId)
        .then((res) => setWards(res.data?.data || []))
        .catch(() => setWards([]));
    } else {
      setWards([]);
    }
  }, [form.provinceId, form.format]);

  const selectedSavedAddress = useMemo(
    () => savedAddresses.find((a) => a.id === selectedAddressId),
    [savedAddresses, selectedAddressId]
  );

  useEffect(() => {
    if (!mounted || items.length === 0) return;

    const toDistrictId =
      selectedAddressId !== "new"
        ? selectedSavedAddress?.districtId
        : form.districtId;
    const toWardCode =
      selectedAddressId !== "new"
        ? selectedSavedAddress?.wardCode
        : form.format === "NEW"
          ? form.wardCode
          : undefined;

    const totalWeight = Math.max(
      300,
      items.reduce((acc, i) => acc + i.quantity * 320, 0)
    );

    setCalculatingShip(true);
    shippingApi
      .calculateFee({
        toDistrictId: typeof toDistrictId === "number" ? toDistrictId : undefined,
        toWardCode: toWardCode || undefined,
        weight: totalWeight,
        orderValue: Math.round(subtotal),
      })
      .then((res) => {
        const data = res.data?.data;
        if (data) {
          setShippingFee(Number(data.fee ?? (subtotal >= 500_000 ? 0 : 30_000)));
          setEstimatedDays(Number(data.estimatedDays ?? 3));
          setShippingSource(data.source === "ghn" ? "ghn" : "fallback");
        }
      })
      .catch(() => {
        setShippingFee(subtotal >= 500_000 ? 0 : 30_000);
        setEstimatedDays(3);
        setShippingSource("fallback");
      })
      .finally(() => setCalculatingShip(false));
  }, [
    mounted,
    items,
    subtotal,
    selectedAddressId,
    selectedSavedAddress?.districtId,
    selectedSavedAddress?.wardCode,
    form.districtId,
    form.wardCode,
    form.format,
  ]);

  useEffect(() => {
    if (!mounted || orderRedirecting || items.length > 0) return;
    const timer = window.setTimeout(() => {
      if (useCartStore.getState().items.length === 0) router.push("/gio-hang");
    }, 300);
    return () => window.clearTimeout(timer);
  }, [items.length, mounted, orderRedirecting, router]);

  const discount = appliedVoucher?.totalSavings ?? 0;

  // Keep applied voucher live-validated whenever subtotal or shippingFee changes
  useEffect(() => {
    if (!voucherCode || subtotal <= 0) return;
    let active = true;
    voucherApi
      .validate({
        code: voucherCode,
        subtotal: Math.round(subtotal),
        shippingFee: Math.round(shippingFee),
        productIds: items.map((i) => i.productId).filter(Boolean),
      })
      .then((res) => {
        if (active && res.data?.data) {
          setAppliedVoucher(res.data.data);
          setVoucherError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setAppliedVoucher(null);
          setVoucherCode(null);
          setVoucherError(err?.response?.data?.error || null);
        }
      });
    return () => {
      active = false;
    };
  }, [voucherCode, subtotal, shippingFee, items]);

  const maxRedeemablePoints = useMemo(() => {
    if (!pointsBalance) return 0;
    const maxDiscountVnd = Math.floor(subtotal * 0.5);
    const maxPtsByOrder = Math.floor(maxDiscountVnd / 10);
    return Math.min(pointsBalance, maxPtsByOrder);
  }, [pointsBalance, subtotal]);

  const pointsDiscount = Math.min(pointsToUse, maxRedeemablePoints) * 10;

  const giftCardDiscount = useMemo(() => {
    if (!appliedGiftCard) return 0;
    const afterOther = Math.max(0, subtotal + shippingFee - discount - pointsDiscount);
    return Math.min(appliedGiftCard.balance, afterOther);
  }, [appliedGiftCard, discount, pointsDiscount, shippingFee, subtotal]);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const applyVoucher = async (overrideCode?: string) => {
    const code = (overrideCode ?? voucherInput).trim().toUpperCase();
    if (!code) {
      setVoucherCode(null);
      setAppliedVoucher(null);
      setVoucherError(null);
      toast.error(t("voucherInvalid"));
      return;
    }
    setValidatingVoucher(true);
    setVoucherError(null);
    try {
      const res = await voucherApi.validate({
        code,
        subtotal: Math.round(subtotal),
        shippingFee: Math.round(shippingFee),
        productIds: items.map((i) => i.productId).filter(Boolean),
      });
      const validated: ValidatedVoucher = res.data?.data;
      setVoucherInput(code);
      setVoucherCode(code);
      setAppliedVoucher(validated);
      toast.success(t("voucherApplied", { code }), {
        description: isEn
          ? `${validated.formulaEn} (−${formatPrice(validated.totalSavings)})`
          : `${validated.formulaVi} (−${formatPrice(validated.totalSavings)})`,
      });
    } catch (err: any) {
      const msg = err?.response?.data?.error || t("voucherInvalid");
      setVoucherError(msg);
      toast.error(msg);
    } finally {
      setValidatingVoucher(false);
    }
  };

  const removeVoucher = () => {
    setVoucherCode(null);
    setAppliedVoucher(null);
    setVoucherInput("");
    setVoucherError(null);
  };

  const applyGiftCard = async () => {
    const code = giftCardInput.trim().toUpperCase();
    if (!code) return;
    if (!isAuthenticated) {
      toast.error(
        isEn
          ? "Please sign in to verify and use a gift card"
          : "Vui lòng đăng nhập để kiểm tra và sử dụng thẻ quà tặng"
      );
      return;
    }
    setCheckingGiftCard(true);
    try {
      const { data } = await giftCardApi.check(code);
      const card = data.data;
      const balance = Number(card?.balance ?? 0);
      if (balance <= 0) {
        toast.error(isEn ? "Gift card has zero balance" : "Thẻ quà tặng đã hết số dư");
        return;
      }
      setAppliedGiftCard({ code: card.code ?? code, balance });
      toast.success(
        isEn
          ? `Applied Gift Card (${formatPrice(balance)} available)`
          : `Đã áp dụng thẻ quà tặng (số dư ${formatPrice(balance)})`
      );
    } catch (err: any) {
      setAppliedGiftCard(null);
      toast.error(
        err.response?.data?.error ||
          (isEn ? "Invalid or unavailable gift card" : "Mã thẻ quà tặng không hợp lệ")
      );
    } finally {
      setCheckingGiftCard(false);
    }
  };

  const validateAddressStep = () => {
    if (selectedAddressId !== "new") return true;
    if (!form.shippingName.trim() || form.shippingName.trim().length < 2) {
      toast.error(isEn ? "Please enter recipient name" : "Vui lòng nhập họ tên người nhận");
      return false;
    }
    if (!/^0\d{9}$/.test(form.shippingPhone.trim())) {
      toast.error(
        isEn
          ? "Invalid phone number (10 digits starting with 0)"
          : "Số điện thoại không hợp lệ (10 số bắt đầu bằng 0)"
      );
      return false;
    }
    if (!form.street.trim() || !form.province.trim() || !form.ward.trim()) {
      toast.error(
        isEn ? "Please complete your shipping address" : "Vui lòng nhập đầy đủ địa chỉ giao hàng"
      );
      return false;
    }
    return true;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading || items.length === 0) return;
    if (!validateAddressStep()) {
      setActiveStep(1);
      return;
    }
    setLoading(true);

    try {
      const idempotencyKey = getOrCreateIdempotencyKey();

      const finalPayload: any = {
        paymentMethod: form.paymentMethod,
        note: buildOrderNoteWithMonograms(form.note, items),
        voucherCode: voucherCode ?? undefined,
        giftCardCode: appliedGiftCard?.code ?? undefined,
        pointsToUse: pointsToUse > 0 ? pointsToUse : undefined,
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      };

      if (selectedAddressId !== "new" && selectedSavedAddress) {
        finalPayload.addressId = selectedAddressId;
        finalPayload.shippingName = selectedSavedAddress.fullName || "";
        finalPayload.shippingPhone = selectedSavedAddress.phone || "";
        finalPayload.shippingAddress = `${selectedSavedAddress.street}, ${selectedSavedAddress.ward}, ${selectedSavedAddress.district}, ${selectedSavedAddress.province}`;
        if (typeof selectedSavedAddress.districtId === "number") {
          finalPayload.toDistrictId = selectedSavedAddress.districtId;
        }
        if (selectedSavedAddress.wardCode) {
          finalPayload.toWardCode = selectedSavedAddress.wardCode;
        }
        finalPayload.addressType = selectedSavedAddress.type;
      } else {
        finalPayload.shippingName = form.shippingName.trim();
        finalPayload.shippingPhone = form.shippingPhone.trim();
        finalPayload.shippingAddress = `${form.street.trim()}, ${form.ward}, ${
          form.district ? form.district + ", " : ""
        }${form.province}`;
        if (typeof form.districtId === "number") {
          finalPayload.toDistrictId = form.districtId;
        }
        finalPayload.toWardCode = form.format === "NEW" ? form.wardCode : undefined;
        finalPayload.addressType = form.addressType;
      }

      const { data } = await orderApi.create(finalPayload, idempotencyKey);
      const createdOrder = data.data;
      const orderCode: string = createdOrder.code;
      saveGuestOrderToken(orderCode, createdOrder.guestToken);

      setOrderRedirecting(true);
      clear();
      toast.success(t("orderSuccess"));

      if (form.paymentMethod === "VNPAY") {
        try {
          const payRes = await paymentApi.createVnpay(orderCode);
          const url = payRes.data?.data?.url;
          if (url) {
            window.location.href = url;
            return;
          }
        } catch {
          // Fall back to result page with pending status
        }
        router.push(`/thanh-toan/ket-qua?status=pending&code=${orderCode}&method=vnpay`);
        return;
      }

      if (form.paymentMethod === "MOMO") {
        try {
          const payRes = await paymentApi.createMomo(orderCode);
          const url = payRes.data?.data?.url;
          if (url) {
            window.location.href = url;
            return;
          }
        } catch {
          // Fall back to result page with pending status
        }
        router.push(`/thanh-toan/ket-qua?status=pending&code=${orderCode}&method=momo`);
        return;
      }

      if (form.paymentMethod === "BANK_TRANSFER") {
        router.push(`/thanh-toan/ket-qua?status=pending&code=${orderCode}&method=vietqr`);
        return;
      }

      router.push(`/thanh-toan/ket-qua?status=success&code=${orderCode}&method=cod`);
    } catch (err: any) {
      toast.error(err.response?.data?.error || t("orderError"));
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || (!orderRedirecting && items.length === 0)) return null;

  if (orderRedirecting) {
    return (
      <div className="container-page py-24 text-center">
        <div className="mx-auto max-w-md rounded-[2px] border border-line bg-surface p-8">
          <p className="overline-text">MINH TIẾN ATELIER</p>
          <p className="mt-3 font-display text-2xl font-medium text-fg">{t("redirecting")}</p>
        </div>
      </div>
    );
  }

  const paymentOptions = [
    { value: "COD", label: t("methodCOD"), desc: t("methodCODDesc") },
    { value: "VNPAY", label: t("methodVNPAY"), desc: t("methodVNPAYDesc") },
    { value: "MOMO", label: t("methodMOMO"), desc: t("methodMOMODesc") },
    {
      value: "BANK_TRANSFER",
      label: isEn ? "VietQR Bank Transfer" : "Chuyển khoản VietQR",
      desc: isEn
        ? "Instant QR code with auto-filled order amount & code"
        : "Quét mã QR ngân hàng tự động điền số tiền & mã đơn",
    },
  ] as const;

  const subSteps = [
    { id: 1 as const, label: isEn ? "Shipping Info" : "Thông tin giao nhận" },
    { id: 2 as const, label: isEn ? "Delivery Method" : "Vận chuyển" },
    { id: 3 as const, label: isEn ? "Payment" : "Thanh toán" },
  ];

  return (
    <div className="container-page py-8 md:py-12">
      <CheckoutSteps current={2} />

      <Reveal className="mb-8 mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="overline-text">{t("overline")}</p>
          <h1 className="mt-2 font-display text-3xl font-medium text-fg md:text-4xl">
            {t("title")}
          </h1>
        </div>
        <Link href="/gio-hang" className="luxury-link min-h-[44px] gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("backToCart")}
        </Link>
      </Reveal>

      {/* Visual 3-step checkout switcher */}
      <div className="mb-8 grid grid-cols-3 gap-2 sm:gap-3" role="tablist" aria-label="Checkout substeps">
        {subSteps.map((s) => {
          const isActive = activeStep === s.id;
          const isCompleted = activeStep > s.id;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveStep(s.id)}
              className={cn(
                "flex min-h-[48px] items-center gap-2.5 rounded-[2px] border px-3 py-2.5 text-left transition-colors sm:px-4",
                isActive
                  ? "border-line-strong bg-elevated text-fg"
                  : isCompleted
                    ? "border-line bg-surface text-fg-secondary hover:border-line-strong"
                    : "border-line bg-canvas text-fg-muted hover:border-line-strong"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold tabular-nums",
                  isActive
                    ? "bg-cta text-cta-fg"
                    : isCompleted
                      ? "border border-bronze/40 bg-bronze/10 text-bronze"
                      : "border border-line bg-elevated text-fg-muted"
                )}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : s.id}
              </span>
              <span className="truncate text-xs font-medium tracking-wide sm:text-sm">
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* STEP 01: Shipping Address */}
          <Reveal
            as="section"
            className={cn(
              "rounded-[2px] border bg-surface p-5 transition-colors sm:p-6",
              activeStep === 1 ? "border-line-strong" : "border-line"
            )}
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-3">
                <span className="editorial-num text-xl text-bronze" aria-hidden="true">
                  01
                </span>
                <h2 id="shipping-heading" className="font-display text-xl font-medium text-fg">
                  {t("shippingInfo")}
                </h2>
              </div>
              {activeStep !== 1 && (
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="btn-ghost min-h-[44px] px-3 text-xs text-bronze"
                >
                  {isEn ? "Edit" : "Chỉnh sửa"}
                </button>
              )}
            </div>

            {savedAddresses.length > 0 && (
              <div className="mb-6 space-y-3" role="radiogroup" aria-label={t("shippingInfo")}>
                {savedAddresses.map((addr) => {
                  const selected = selectedAddressId === addr.id;
                  return (
                    <label
                      key={addr.id}
                      className={cn(
                        "flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[2px] border p-4 transition-colors duration-150",
                        selected
                          ? "border-line-strong bg-elevated"
                          : "border-line bg-canvas hover:border-line-strong"
                      )}
                    >
                      <input
                        type="radio"
                        name="addressSelect"
                        checked={selected}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1 h-4 w-4 accent-bronze"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-fg">{addr.fullName}</span>
                          <span className="font-mono text-xs text-fg-secondary">{addr.phone}</span>
                          <span
                            className={cn(
                              "rounded-[2px] border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em]",
                              addr.type === "OFFICE"
                                ? "border-line-strong bg-subtle text-fg-secondary"
                                : "border-bronze/35 bg-bronze/10 text-bronze"
                            )}
                          >
                            {addr.type === "OFFICE" ? t("typeOffice") : t("typeHome")}
                          </span>
                        </span>
                        <span className="block text-sm text-fg-secondary">
                          {addr.street}, {addr.ward}, {addr.district}, {addr.province}
                        </span>
                      </span>
                    </label>
                  );
                })}

                <label
                  className={cn(
                    "flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[2px] border border-dashed p-4 transition-colors duration-150",
                    selectedAddressId === "new"
                      ? "border-line-strong bg-elevated"
                      : "border-line bg-canvas hover:border-line-strong"
                  )}
                >
                  <input
                    type="radio"
                    name="addressSelect"
                    checked={selectedAddressId === "new"}
                    onChange={() => setSelectedAddressId("new")}
                    className="h-4 w-4 accent-bronze"
                  />
                  <MapPin className="h-4 w-4 text-bronze" aria-hidden="true" />
                  <span className="text-sm font-medium text-fg">{t("shipToOther")}</span>
                </label>
              </div>
            )}

            {selectedAddressId === "new" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    className="inline-flex rounded-[2px] border border-line bg-elevated p-1"
                    role="radiogroup"
                    aria-label={t("addressFormat")}
                  >
                    {(["NEW", "OLD"] as const).map((format) => (
                      <label
                        key={format}
                        className={cn(
                          "flex min-h-[44px] cursor-pointer select-none items-center rounded-[2px] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                          form.format === format
                            ? "bg-cta font-semibold text-cta-fg"
                            : "text-fg-secondary hover:text-fg"
                        )}
                      >
                        <input
                          type="radio"
                          name="format"
                          checked={form.format === format}
                          onChange={() => setForm({ ...form, format })}
                          className="sr-only"
                        />
                        {format === "OLD" ? t("formatOld") : t("formatNew")}
                      </label>
                    ))}
                  </div>
                </div>

                {form.format === "NEW" && (
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-fg-muted">
                      {isEn
                        ? "Quick address lookup (optional)"
                        : "Tìm nhanh địa chỉ hành chính (tùy chọn)"}
                    </p>
                    <AddressSelect
                      onChange={(loc) => {
                        setForm((prev) => ({
                          ...prev,
                          provinceId: loc.provinceId ?? prev.provinceId,
                          province: loc.provinceName || prev.province,
                          districtId: loc.districtId ?? prev.districtId,
                          district: loc.districtName || prev.district,
                          wardCode: loc.wardCode || prev.wardCode,
                          ward: loc.wardName || prev.ward,
                        }));
                      }}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="shippingName"
                      className="mb-1.5 block text-sm font-medium text-fg-secondary"
                    >
                      {t("fullName")}
                    </label>
                    <input
                      id="shippingName"
                      name="shippingName"
                      required
                      value={form.shippingName}
                      onChange={handleChange}
                      autoComplete="name"
                      className="input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="shippingPhone"
                      className="mb-1.5 block text-sm font-medium text-fg-secondary"
                    >
                      {t("phone")}
                    </label>
                    <input
                      id="shippingPhone"
                      name="shippingPhone"
                      required
                      value={form.shippingPhone}
                      onChange={handleChange}
                      autoComplete="tel"
                      inputMode="tel"
                      className="input font-mono"
                    />
                  </div>

                  {form.format === "OLD" ? (
                    <>
                      <div>
                        <label
                          htmlFor="province-old"
                          className="mb-1.5 block text-sm font-medium text-fg-secondary"
                        >
                          {t("province")}
                        </label>
                        <input
                          id="province-old"
                          required
                          value={form.province}
                          onChange={(e) => setForm({ ...form, province: e.target.value })}
                          className="input"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="district-old"
                          className="mb-1.5 block text-sm font-medium text-fg-secondary"
                        >
                          {t("district")}
                        </label>
                        <input
                          id="district-old"
                          required
                          value={form.district}
                          onChange={(e) => setForm({ ...form, district: e.target.value })}
                          className="input"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label
                          htmlFor="ward-old"
                          className="mb-1.5 block text-sm font-medium text-fg-secondary"
                        >
                          {t("ward")}
                        </label>
                        <input
                          id="ward-old"
                          required
                          value={form.ward}
                          onChange={(e) => setForm({ ...form, ward: e.target.value })}
                          className="input"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <span
                          id="province-label"
                          className="mb-1.5 block text-sm font-medium text-fg-secondary"
                        >
                          {t("province")}
                        </span>
                        <div className="relative" aria-labelledby="province-label">
                          <Combobox
                            placeholder={t("selectProvince")}
                            items={provinces.map((p) => ({ id: p.id, label: p.name }))}
                            value={form.provinceId}
                            onChange={(item) =>
                              setForm({
                                ...form,
                                provinceId: item.id,
                                province: item.label,
                                districtId: undefined,
                                district: "",
                                wardCode: undefined,
                                ward: "",
                              })
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <span
                          id="ward-label"
                          className="mb-1.5 block text-sm font-medium text-fg-secondary"
                        >
                          {t("ward")}
                        </span>
                        <div className="relative" aria-labelledby="ward-label">
                          <Combobox
                            placeholder={t("selectWard")}
                            items={wards.map((w) => ({
                              id: w.code,
                              label: w.name,
                              subLabel: w.districtName,
                              districtId: w.districtId,
                            }))}
                            value={form.wardCode}
                            disabled={!form.provinceId}
                            onChange={(item) =>
                              setForm({
                                ...form,
                                wardCode: item.id,
                                ward: item.label,
                                district: item.subLabel || form.district,
                                districtId: item.districtId ?? form.districtId,
                              })
                            }
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="md:col-span-2">
                    <label
                      htmlFor="street"
                      className="mb-1.5 block text-sm font-medium text-fg-secondary"
                    >
                      {t("street")}
                    </label>
                    <input
                      id="street"
                      name="street"
                      required
                      value={form.street}
                      onChange={handleChange}
                      autoComplete="street-address"
                      className="input"
                    />
                  </div>

                  <fieldset className="md:col-span-2">
                    <legend className="mb-2 text-sm font-medium text-fg-secondary">
                      {t("addressTypeLabel")}
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {(["HOME", "OFFICE"] as const).map((type) => (
                        <label
                          key={type}
                          className={cn(
                            "flex min-h-[44px] cursor-pointer select-none items-center rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                            form.addressType === type
                              ? "border-cta bg-cta font-semibold text-cta-fg"
                              : "border-line bg-canvas text-fg-secondary hover:border-line-strong hover:text-fg"
                          )}
                        >
                          <input
                            type="radio"
                            name="addressType"
                            checked={form.addressType === type}
                            onChange={() => setForm({ ...form, addressType: type })}
                            className="sr-only"
                          />
                          {type === "HOME" ? t("typeHome") : t("typeOffice")}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (validateAddressStep()) setActiveStep(2);
                  }}
                  className="btn-secondary gap-2"
                >
                  {isEn ? "Continue to Shipping" : "Tiếp tục tới Vận chuyển"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </Reveal>

          {/* STEP 02: GHN Shipping */}
          <Reveal
            as="section"
            className={cn(
              "rounded-[2px] border bg-surface p-5 transition-colors sm:p-6",
              activeStep === 2 ? "border-line-strong" : "border-line"
            )}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-3">
                <span className="editorial-num text-xl text-bronze" aria-hidden="true">
                  02
                </span>
                <h2 className="font-display text-xl font-medium text-fg">
                  {isEn ? "Shipping Method (GHN)" : "Phương thức vận chuyển (GHN)"}
                </h2>
              </div>
              {activeStep !== 2 && (
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="btn-ghost min-h-[44px] px-3 text-xs text-bronze"
                >
                  {isEn ? "View" : "Xem"}
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-[2px] border border-line-strong bg-elevated p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-bronze/30 bg-bronze/10 text-bronze">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-fg">
                    {isEn ? "GHN Express Nationwide" : "Giao Hàng Nhanh (GHN) Toàn Quốc"}
                  </p>
                  <p className="mt-0.5 text-xs text-fg-secondary">
                    {calculatingShip
                      ? isEn
                        ? "Calculating live shipping fee..."
                        : "Đang tính phí vận chuyển..."
                      : isEn
                        ? `Estimated delivery: ${estimatedDays} business days · ${shippingSource === "ghn" ? "Live GHN rate" : "Standard Maison rate"}`
                        : `Dự kiến giao trong ${estimatedDays} ngày làm việc · ${shippingSource === "ghn" ? "Cước GHN thực tế" : "Cước tiêu chuẩn Maison"}`}
                  </p>
                </div>
              </div>
              <div className="font-mono text-base font-semibold tabular-nums text-fg">
                {shippingFee === 0 ? t("shippingFree") : formatPrice(shippingFee)}
              </div>
            </div>

            {activeStep === 2 && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="btn-secondary gap-2"
                >
                  {isEn ? "Continue to Payment" : "Tiếp tục tới Thanh toán"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </Reveal>

          {/* STEP 03: 4 Payment Methods & Order Note */}
          <Reveal
            as="section"
            className={cn(
              "rounded-[2px] border bg-surface p-5 transition-colors sm:p-6",
              activeStep === 3 ? "border-line-strong" : "border-line"
            )}
          >
            <div className="mb-5 flex items-baseline gap-3">
              <span className="editorial-num text-xl text-bronze" aria-hidden="true">
                03
              </span>
              <h2 id="payment-heading" className="font-display text-xl font-medium text-fg">
                {t("paymentMethod")}
              </h2>
            </div>

            <div
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              role="radiogroup"
              aria-label={t("paymentMethod")}
            >
              {paymentOptions.map((method) => {
                const Icon = PAYMENT_ICONS[method.value];
                const selected = form.paymentMethod === method.value;
                return (
                  <label
                    key={method.value}
                    className={cn(
                      "relative flex min-h-[104px] cursor-pointer flex-col gap-1.5 rounded-[2px] border p-4 transition-colors duration-150",
                      selected
                        ? "border-line-strong bg-elevated"
                        : "border-line bg-canvas hover:border-line-strong"
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.value}
                      checked={selected}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                        selected
                          ? "bg-cta text-cta-fg"
                          : "border border-line bg-elevated text-fg-secondary"
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="mt-1 text-sm font-semibold text-fg">{method.label}</span>
                    <span className="text-xs leading-relaxed text-fg-secondary">{method.desc}</span>
                    {selected && (
                      <span
                        className="absolute right-3.5 top-3.5 flex h-5 w-5 items-center justify-center rounded-full bg-cta text-cta-fg"
                        aria-hidden="true"
                      >
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            <div className="mt-6 border-t border-line pt-5 space-y-3">
              {items.some((i) => sanitizeMonogramText(i.monogram?.text ?? "")) && (
                <div className="rounded-[2px] border border-bronze/35 bg-elevated px-4 py-3 text-xs text-fg-secondary">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-bronze">
                    ATELIER MONOGRAM INCLUDED
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {isEn
                      ? "Your custom embroidery specifications will be attached automatically to this order."
                      : "Thông số thêu chữ ký cá nhân trên áo sẽ được tự động đính kèm vào đơn hàng."}
                  </p>
                </div>
              )}
              <label htmlFor="order-note" className="mb-2 block text-sm font-medium text-fg-secondary">
                {t("noteHeading")}
              </label>
              <textarea
                id="order-note"
                name="note"
                placeholder={t("notePlaceholder")}
                value={form.note}
                onChange={handleChange}
                rows={3}
                className="input resize-y"
              />
            </div>
          </Reveal>
        </div>

        {/* Sticky Sidebar: Voucher, Gift Card, Loyalty Points & Order Summary */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Reveal
            direction="left"
            delay={0.05}
            className="space-y-4 rounded-[2px] border border-line bg-surface p-5"
          >
            {/* Voucher + Live Boutique Privilege Wallet */}
            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <TicketPercent className="h-4 w-4 text-bronze" aria-hidden="true" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-fg">
                    {t("voucherHeading")}
                  </h2>
                </div>
                {publicVouchers.length > 0 && (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-bronze">
                    {isEn
                      ? `${publicVouchers.length} available`
                      : `${publicVouchers.length} mã khả dụng`}
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <label htmlFor="voucher" className="sr-only">
                  {t("voucherPlaceholder")}
                </label>
                <input
                  id="voucher"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder={t("voucherPlaceholder")}
                  className="input py-2.5 text-sm uppercase placeholder:normal-case"
                />
                <button
                  type="button"
                  disabled={validatingVoucher}
                  onClick={() => applyVoucher()}
                  className="btn-outline shrink-0 px-4 text-xs"
                >
                  {validatingVoucher ? "..." : t("voucherApply")}
                </button>
              </div>

              {voucherError && (
                <p className="mt-2 text-xs text-error">{voucherError}</p>
              )}

              {appliedVoucher && (
                <div className="mt-2.5 flex items-start justify-between gap-2 rounded-[2px] border border-success/30 bg-success-light px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-mono font-semibold text-success">
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{appliedVoucher.code}</span>
                      <span>· −{formatPrice(appliedVoucher.totalSavings)}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-fg-secondary">
                      {isEn ? appliedVoucher.formulaEn : appliedVoucher.formulaVi}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeVoucher}
                    className="shrink-0 text-[11px] text-fg-muted underline hover:text-fg"
                  >
                    {isEn ? "Remove" : "Gỡ"}
                  </button>
                </div>
              )}

              {/* Public Boutique Privilege Wallet (1-Click Apply) */}
              {publicVouchers.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-line pt-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted">
                    {isEn ? "Maison Privileges" : "Ví Ưu Đãi Minh Tiến"}
                  </p>
                  <div className="max-h-52 space-y-2 overflow-y-auto pr-0.5">
                    {publicVouchers.map((v) => {
                      const eligible = v.minOrder <= 0 || subtotal >= v.minOrder;
                      const shortfall = Math.max(0, v.minOrder - subtotal);
                      const estSavings = estimateVoucherSavings(v, subtotal, shippingFee);
                      const isApplied = voucherCode === v.code;
                      return (
                        <div
                          key={v.id}
                          className={cn(
                            "flex items-center justify-between gap-2.5 rounded-[2px] border p-2.5 transition-colors",
                            isApplied
                              ? "border-bronze bg-bronze/10"
                              : eligible
                                ? "border-line bg-elevated/70 hover:border-line-strong"
                                : "border-line/70 bg-canvas opacity-75"
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[11px] font-semibold tracking-wider text-bronze">
                                {v.code}
                              </span>
                              {eligible && estSavings > 0 && (
                                <span className="font-mono text-[10px] text-success">
                                  −{formatPrice(estSavings)}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-fg-secondary">
                              {isEn ? v.formulaEn : v.formulaVi}
                            </p>
                            {!eligible && (
                              <p className="mt-0.5 text-[10px] text-bronze">
                                {isEn
                                  ? `Add ${formatPrice(shortfall)} more to unlock`
                                  : `Mua thêm ${formatPrice(shortfall)} để mở khóa`}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={!eligible || isApplied || validatingVoucher}
                            onClick={() => applyVoucher(v.code)}
                            className={cn(
                              "shrink-0 rounded-[2px] border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors",
                              isApplied
                                ? "border-bronze bg-bronze text-on-accent"
                                : eligible
                                  ? "border-cta bg-cta text-cta-fg hover:opacity-90"
                                  : "cursor-not-allowed border-line text-fg-muted"
                            )}
                          >
                            {isApplied
                              ? isEn
                                ? "Applied"
                                : "Đang dùng"
                              : isEn
                                ? "Apply"
                                : "Áp dụng"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Gift Card */}
            <div className="border-t border-line pt-4">
              <div className="mb-2.5 flex items-center gap-2">
                <Gift className="h-4 w-4 text-bronze" aria-hidden="true" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-fg">
                  {isEn ? "Gift Card" : "Thẻ quà tặng"}
                </h2>
              </div>
              <div className="flex gap-2">
                <input
                  value={giftCardInput}
                  onChange={(e) => setGiftCardInput(e.target.value)}
                  placeholder={isEn ? "GC-XXXXXX-..." : "Nhập mã GC-..."}
                  className="input py-2.5 text-sm uppercase placeholder:normal-case"
                />
                <button
                  type="button"
                  onClick={applyGiftCard}
                  disabled={checkingGiftCard || !giftCardInput.trim()}
                  className="btn-outline shrink-0 px-4 text-xs"
                >
                  {checkingGiftCard ? "..." : t("voucherApply")}
                </button>
              </div>
              {appliedGiftCard && (
                <div className="mt-2 flex items-center justify-between text-xs text-bronze">
                  <span>
                    {appliedGiftCard.code} ({formatPrice(appliedGiftCard.balance)})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedGiftCard(null);
                      setGiftCardInput("");
                    }}
                    className="text-fg-muted underline hover:text-fg"
                  >
                    {isEn ? "Remove" : "Gỡ"}
                  </button>
                </div>
              )}
            </div>

            {/* Loyalty Points */}
            {isAuthenticated && pointsBalance > 0 && (
              <div className="border-t border-line pt-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-fg">
                    <Award className="h-4 w-4 text-bronze" aria-hidden="true" />
                    {isEn ? "Loyalty Points" : "Điểm thưởng"}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-fg-secondary">
                    {pointsBalance.toLocaleString("vi-VN")} pts
                  </span>
                </div>
                <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-[2px] border border-line bg-elevated px-3.5 py-2 text-xs">
                  <span className="text-fg-secondary">
                    {isEn
                      ? `Redeem up to ${maxRedeemablePoints.toLocaleString("vi-VN")} pts (−${formatPrice(maxRedeemablePoints * 10)})`
                      : `Dùng tối đa ${maxRedeemablePoints.toLocaleString("vi-VN")} điểm (−${formatPrice(maxRedeemablePoints * 10)})`}
                  </span>
                  <input
                    type="checkbox"
                    checked={pointsToUse > 0}
                    onChange={(e) =>
                      setPointsToUse(e.target.checked ? maxRedeemablePoints : 0)
                    }
                    className="h-4 w-4 accent-bronze"
                  />
                </label>
              </div>
            )}
          </Reveal>

          <Reveal direction="left" delay={0.1}>
            <OrderSummary
              items={items}
              subtotal={subtotal}
              shippingFee={shippingFee}
              discount={discount}
              giftCardDiscount={giftCardDiscount}
              pointsDiscount={pointsDiscount}
              estimatedDays={estimatedDays}
              mode="checkout"
            />
          </Reveal>

          <Reveal
            direction="left"
            delay={0.14}
            className="rounded-[2px] border border-line bg-surface p-5"
          >
            <button type="submit" disabled={loading} className="btn-primary w-full gap-2">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {loading ? t("submitting") : t("submit")}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-fg-muted">
              <Lock className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
              {t("secureNote")}
            </p>
          </Reveal>
        </div>
      </form>
    </div>
  );
}
