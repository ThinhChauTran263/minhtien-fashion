"use client";

import { useParams } from "next/navigation";
import { BlogForm } from "@/components/admin/blog-form";

export default function EditBlogPostPage() {
  const params = useParams<{ id: string }>();
  return <BlogForm postId={params.id} />;
}
