"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { ProductCard } from "@/components/product/product-card";
import { userApi } from "@/lib/api";
import { resolveProductImage } from "@/lib/catalog-media";
import { Button, EmptyState, PageHeader, Skeleton } from "@/components/ui";

export default function WishlistPage() {
  const t = useTranslations("account");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    userApi
      .getWishlist()
      .then(({ data }) => setItems(data.data ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        compact
        overline={t("wishlistOverline")}
        title={t("wishlistTitle")}
      />

      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="aspect-[3/4] w-full rounded-[2px]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6" aria-hidden="true" />}
          title={t("wishlistEmpty")}
          action={
            <Link href="/san-pham" className="btn-primary">
              {t("browseCatalog")}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => {
            const normalizedProduct = {
              ...item.product,
              thumbnail: resolveProductImage(
                item.product?.thumbnail,
                item.product?.slug
              ),
            };
            return (
              <div key={item.id} className="flex flex-col gap-2.5">
                <ProductCard product={normalizedProduct} />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  fullWidth
                  className="border border-error/25 text-error hover:bg-error-light hover:text-error"
                  onClick={async () => {
                    await userApi.removeFromWishlist(item.product.id);
                    toast.success(t("wishlistRemoved"));
                    load();
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("wishlistRemove")}</span>
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
