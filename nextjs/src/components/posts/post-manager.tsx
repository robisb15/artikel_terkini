"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PaginatedPosts, Post, User } from "@/lib/type";
import PostForm from "@/components/posts/post-form";
import DeletePostModal from "@/components/posts/delete-modal";

interface MyPostsManagerProps {
  currentUser: User;
}

export default function MyPostsManager({ currentUser }: MyPostsManagerProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loadingList, setLoadingList] = useState(true);

  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [deletingTarget, setDeletingTarget] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchMyPosts = useCallback(
    async (targetPage: number) => {
      setLoadingList(true);
      try {
        const res = await fetch(
          `/api/posts?page=${targetPage}`,
          { cache: "no-store" }
        );
        const json = await res.json();

        if (res.ok && json?.data) {
          const paginated: PaginatedPosts = json.data;
          const ownPosts = (paginated.data || []).filter(
            (item) => item.user_id === currentUser.id
          );
          setPosts(ownPosts);
          setPage(paginated.current_page || 1);
          setLastPage(paginated.last_page || 1);
        }
      } finally {
        setLoadingList(false);
      }
    },
    [currentUser.id]
  );

  useEffect(() => {
     let active = true;
  
      const timer = setTimeout(() => {
        if (!active) return;
        void fetchMyPosts(page);
      }, 0);
  
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }, [fetchMyPosts, page]);


  async function handleConfirmDelete() {
    if (!deletingTarget) return;

    setDeleting(true);
    setStatusMessage(null);

    try {
      const res = await fetch(`/api/posts/${deletingTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();

      if (!res.ok || json.statusResult === false) {
        setStatusMessage({
          type: "error",
          text: json.message || "Gagal menghapus artikel",
        });
        return;
      }

      setStatusMessage({
        type: "success",
        text: json.message || "Artikel berhasil dihapus",
      });
      setDeletingTarget(null);
      void fetchMyPosts(page);
    } catch {
      setStatusMessage({
        type: "error",
        text: "Terjadi kesalahan jaringan saat menghapus artikel",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Artikel Saya</h1>
          <p className="text-sm text-base-content/70">
            Kelola tulisan yang dipublikasikan oleh <strong>{currentUser.name}</strong>
          </p>
        </div>

        <Link href="/posts/create" className="btn btn-primary btn-sm sm:btn-md">
          + Tulis Artikel Baru
        </Link>
      </div>

      {statusMessage && (
        <div
          role="alert"
          className={`alert text-sm ${
            statusMessage.type === "success" ? "alert-success" : "alert-error"
          }`}
        >
          <span>{statusMessage.text}</span>
        </div>
      )}

      {loadingList ? (
        <div className="flex justify-center py-12">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : posts.length === 0 ? (
        <div className="card border border-base-300 bg-base-100">
          <div className="card-body items-center py-12 text-center">
            <p className="text-base-content/70">
              Anda belum memiliki artikel yang dipublikasikan.
            </p>
            <Link href="/posts/create" className="btn btn-primary btn-sm mt-2">
              Mulai Menulis
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="card border border-base-300 bg-base-100 shadow-sm"
            >
              <div className="card-body">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <Link
                      href={`/posts/${post.id}`}
                      className="card-title text-lg hover:text-primary"
                    >
                      {post.title}
                    </Link>
                    {post.slug && (
                      <p className="font-mono text-xs text-base-content/60">
                        {post.slug}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/posts/${post.id}`}
                      className="btn btn-xs btn-ghost"
                    >
                      Lihat
                    </Link>
                    <button
                      type="button"
                      className="btn btn-xs btn-warning"
                      onClick={() => {
                        setEditingPost(post);
                        setStatusMessage(null);
                      }}
                    >
                      Edit Cepat
                    </button>
                    <button
                      type="button"
                      className="btn btn-xs btn-error"
                      onClick={() => {
                        setDeletingTarget(post);
                        setStatusMessage(null);
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-base-content/80">
                  {post.content}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {lastPage > 1 && (
        <div className="join flex justify-center pt-2">
          <button
            type="button"
            className="join-item btn btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            «
          </button>
          <button type="button" className="join-item btn btn-sm btn-disabled">
            Halaman {page} / {lastPage}
          </button>
          <button
            type="button"
            className="join-item btn btn-sm"
            disabled={page >= lastPage}
            onClick={() => setPage((p) => p + 1)}
          >
            »
          </button>
        </div>
      )}

      {editingPost && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <h3 className="mb-3 text-lg font-bold">
              Edit Artikel #{editingPost.id}
            </h3>

            <PostForm
              initialPost={editingPost}
              rows={6}
              onCancel={() => setEditingPost(null)}
              onSuccess={(updatedPost, message) => {
                setPosts((prev) =>
                  prev.map((item) =>
                    item.id === updatedPost.id ? updatedPost : item
                  )
                );
                setEditingPost(null);
                setStatusMessage({ type: "success", text: message });
              }}
            />
          </div>
          <div
            className="modal-backdrop"
            onClick={() => setEditingPost(null)}
          />
        </dialog>
      )}

      <DeletePostModal
        post={deletingTarget}
        deleting={deleting}
        onCancel={() => setDeletingTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}