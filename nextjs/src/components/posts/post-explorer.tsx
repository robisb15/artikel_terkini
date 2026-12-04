"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import PostCard from "@/components/posts/post-card";
import { fetchPublicPosts } from "@/lib/api";
import { Post } from "@/lib/type";

export default function PostsExplorer() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState<number | undefined>(undefined);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPosts = useCallback(async (targetPage: number, query: string) => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const paginated = await fetchPublicPosts({
        page: targetPage,
        search: query,
      });

      setPosts(paginated.data ?? []);
      setPage(paginated.current_page ?? targetPage);
      setLastPage(paginated.last_page ?? 1);
      setTotal(paginated.total);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal memuat daftar artikel."
      );
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
     let active = true;
  
      const timer = setTimeout(() => {
        if (!active) return;
        void loadPosts(page, activeSearch);
      }, 0);
  
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }, [loadPosts, page, activeSearch]);


  function handleSearchSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setPage(1);
    setActiveSearch(searchInput.trim());
  }

  function handleResetSearch() {
    setSearchInput("");
    setActiveSearch("");
    setPage(1);
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full max-w-md items-center gap-2"
        >
          <input
            type="text"
            placeholder="Cari judul atau isi artikel..."
            className="input input-bordered w-full"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary shrink-0">
            Cari
          </button>
          {activeSearch && (
            <button
              type="button"
              onClick={handleResetSearch}
              className="btn btn-ghost shrink-0"
            >
              Reset
            </button>
          )}
        </form>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          {typeof total === "number" && (
            <span className="text-sm text-base-content/70">
              Total: <strong>{total}</strong> artikel
            </span>
          )}
          <Link href="/posts/create" className="btn btn-primary btn-sm">
            + Tulis artikel
          </Link>
        </div>
      </div>

      {activeSearch && (
        <div className="text-sm text-base-content/70">
          Menampilkan hasil pencarian untuk:{" "}
          <span className="badge badge-neutral font-medium">{activeSearch}</span>
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="alert alert-error text-sm">
          <span>{errorMessage}</span>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="card h-48 border border-base-300 bg-base-100 p-5"
            >
              <div className="skeleton mb-3 h-6 w-3/4" />
              <div className="skeleton mb-2 h-4 w-full" />
              <div className="skeleton h-4 w-2/3" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="card border border-base-300 bg-base-100">
          <div className="card-body items-center text-center py-12">
            <p className="text-base-content/70">
              {activeSearch
                ? `Tidak ada artikel yang cocok dengan kata kunci "${activeSearch}".`
                : "Belum ada artikel yang dipublikasikan."}
            </p>
            {activeSearch && (
              <button
                type="button"
                onClick={handleResetSearch}
                className="btn btn-sm btn-outline mt-2"
              >
                Tampilkan semua artikel
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}


      {!loading && lastPage > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 pt-4 sm:flex-row">
          <p className="text-sm text-base-content/70">
            Halaman <strong>{page}</strong> dari <strong>{lastPage}</strong>
          </p>

          <div className="join">
            <button
              type="button"
              className="join-item btn btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              « Sebelumnya
            </button>

            {Array.from({ length: lastPage }, (_, index) => index + 1).map(
              (pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  className={`join-item btn btn-sm ${
                    pageNumber === page ? "btn-active btn-primary" : ""
                  }`}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              )
            )}

            <button
              type="button"
              className="join-item btn btn-sm"
              disabled={page >= lastPage}
              onClick={() => setPage((prev) => Math.min(lastPage, prev + 1))}
            >
              Berikutnya »
            </button>
          </div>
        </div>
      )}
    </div>
  );
}