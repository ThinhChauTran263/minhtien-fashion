"use client";

import { useParams } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";

export default function AdminEditProductPage() {
  const params = useParams<{ id: string }>();
  return <ProductForm productId={params.id} />;
}
