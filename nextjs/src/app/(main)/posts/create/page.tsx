"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import PostForm from "@/components/posts/post-form";

export default function CreatePostPage() {
  const router = useRouter();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 lg:px-8">
      <div className="mb-4">
        <Link href="/my-posts" className="btn btn-ghost btn-sm gap-1 px-2">
          <span>←</span> Kembali ke Artikel Saya
        </Link>
      </div>

      <div className="card border border-base-300 bg-base-100 shadow-md">
        <div className="card-body">
          <h1 className="card-title text-2xl font-bold">Tulis Artikel Baru</h1>
          <p className="mb-2 text-sm text-base-content/70">
            Artikel yang dipublikasikan akan terhubung dengan akun Anda.
          </p>

          <PostForm
            rows={8}
            onCancel={() => router.push("/my-posts")}
            onSuccess={() => {
              router.push("/my-posts");
              router.refresh();
            }}
          />
        </div>
      </div>
    </div>
  );
}