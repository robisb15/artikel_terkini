import PostsExplorer from "@/components/posts/post-explorer";

export default function PostsPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:py-14">
      <div className="mb-8 space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Arsip tulisan
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Semua artikel
        </h1>
        <p className="max-w-2xl text-base-content/70">
          Cari artikel berdasarkan topik atau jelajahi seluruh halaman tulisan yang tersedia.
        </p>
      </div>

      <PostsExplorer />
    </section>
  );
}