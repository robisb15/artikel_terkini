import Link from "next/link";
import { Suspense } from "react";
import PostCard from "@/components/posts/post-card";
import { fetchPublicPosts } from "@/lib/api";
import { Post } from "@/lib/type";

export default function HomePage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:py-14">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Ruang baca
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Artikel terbaru
          </h1>
          <p className="max-w-xl text-base-content/70">
            Jelajahi tulisan dari komunitas dan bagikan gagasan Anda.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link href="/posts/create" className="btn btn-primary btn-sm sm:btn-md">
            + Tulis artikel
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="card mt-8 border border-base-300 bg-base-100">
            <div className="card-body text-center text-base-content/70">
              Memuat artikel terbaru...
            </div>
          </div>
        }
      >
        <RecentPosts />
      </Suspense>
    </section>
  );
}

async function RecentPosts() {
  let posts: Post[] = [];
  let fetchError: string | null = null;

  try {
    const paginated = await fetchPublicPosts({ page: 1, perPage: 6 });
    posts = (paginated?.data ?? []).slice(0, 6);
  } catch (err) {
    fetchError =
      err instanceof Error ? err.message : "Gagal memuat artikel terbaru.";
  }

  if (fetchError) {
    return (
      <div role="alert" className="alert alert-error mt-8 text-sm">
        <span>{fetchError}</span>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="card mt-8 border border-base-300 bg-base-100">
        <div className="card-body text-center text-base-content/70">
          Belum ada artikel yang tersedia saat ini.
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
