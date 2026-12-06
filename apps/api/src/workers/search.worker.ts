import { Worker } from "bullmq";
import cron from "node-cron";
import { bullConnection, searchQueue } from "../config/queue";
import { productSearchService } from "../search/product-search.service";
import { logger } from "../config/logger";

export interface SearchJobData {
  type: "upsert_product" | "delete_product" | "rebuild_products_index" | "configure_products_index";
  productId?: string;
}

const searchWorker = new Worker<SearchJobData>(
  "search",
  async (job) => {
    switch (job.data.type) {
      case "configure_products_index":
        await productSearchService.bootstrap();
        break;
      case "upsert_product":
        if (job.data.productId) {
          await productSearchService.upsertProduct(job.data.productId);
        }
        break;
      case "delete_product":
        if (job.data.productId) {
          await productSearchService.deleteProduct(job.data.productId);
        }
        break;
      case "rebuild_products_index":
        await productSearchService.rebuildProductsIndex();
        break;
      default:
        throw new Error(`Unsupported search job: ${job.data.type}`);
    }
  },
  {
    connection: bullConnection,
    concurrency: 3,
  }
);

searchWorker.on("failed", (job, err) => {
  logger.error(`[SearchWorker] Job ${job?.id} failed:`, err.message);
});

searchWorker.on("completed", (job) => {
  logger.info(`[SearchWorker] Job ${job.id} completed`);
});

// F15: job upsert retry hết 5 lần (removeOnFail) trước đây mất đồng bộ lặng lẽ.
// QueueEvents "failed" đã gắn sẵn trong config/queue.ts (log lỗi). Cron này
// rebuild toàn bộ index mỗi đêm để vá mọi lệch lạc còn sót.
cron.schedule(
  "0 3 * * *",
  () => {
    searchQueue
      .add("reconcile", { type: "rebuild_products_index" }, { jobId: `reconcile-${new Date().toISOString().slice(0, 10)}` })
      .catch((err) => logger.error("[SearchWorker] Failed to enqueue nightly reconcile:", err));
  },
  { timezone: "Asia/Ho_Chi_Minh" }
);
logger.info("[SearchWorker] Nightly index reconcile scheduled (3AM Asia/Ho_Chi_Minh)");

export { searchWorker };

