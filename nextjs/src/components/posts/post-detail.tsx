"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Post, User } from "@/lib/type";
import { fetchPublicPostDetail } from "@/lib/api";
import PostForm from "@/components/posts/post-form";
import DeletePostModal from "@/components/posts/delete-modal";

interface PostDetailClientProps {
  postId: string;
}

export default function PostDetailClient({ postId }: PostDetailClientProps) {
  const router = useRouter();

  const [post, setPost] = useState<Post | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadDetail = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    setNotFoundError(null);

    try {
      const [loadedPost, meRes] = await Promise.all([
        fetchPublicPostDetail(postId),
        fetch("/api/auth/me", { cache: "no-store" }),
      ]);

      setPost(loadedPost);

      if (meRes.ok) {
        const meJson = await meRes.json();
        setCurrentUser(meJson?.data?.user ?? meJson?.data ?? null);
      } else {
        setCurrentUser(null);
      }
    } catch (err) {
      setNotFoundError(
        err instanceof Error ? err.message : "Gagal memuat detail artikel."
      );
      setPost(null);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      if (!active) return;
      void loadDetail();
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadDetail]);

  const isOwner =
    currentUser !== null && post !== null && currentUser.id === post.user_id;

  async function handleDelete() {
    if (!post) return;
    setDeleting(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok || data.statusResult === false) {
        setFeedback({
          type: "error",
          message: data.message || "Gagal menghapus artikel",
        });
        setShowDeleteModal(false);
        setDeleting(false);
        return;
      }

      setShowDeleteModal(false);
      router.push("/my-posts");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat menghapus artikel.",
      });
      setShowDeleteModal(false);
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (notFoundError || !post) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12">
        <div role="alert" className="alert alert-error">
          <span>{notFoundError || "Artikel tidak ditemukan."}</span>
        </div>
        <div className="mt-4">
          <Link href="/posts" className="btn btn-outline btn-sm">
            ← Kembali ke Daftar Artikel
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 lg:px-8">
      <div className="mb-4 flex items-center justify-between gap-2">
        <Link href="/posts" className="btn btn-ghost btn-sm gap-1 px-2">
          <span>←</span> Kembali ke Daftar Artikel
        </Link>

        {isOwner && !isEditing && (
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-warning"
              onClick={() => {
                setIsEditing(true);
                setFeedback(null);
              }}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-sm btn-error"
              onClick={() => {
                setShowDeleteModal(true);
                setFeedback(null);
              }}
              disabled={deleting}
            >
              Hapus
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div
          role="alert"
          className={`alert mb-4 text-sm ${
            feedback.type === "success" ? "alert-success" : "alert-error"
          }`}
        >
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="card border border-base-300 bg-base-100 shadow-md">
        <div className="card-body">
          {isEditing ? (
            <div className="space-y-3">
              <h1 className="text-xl font-bold">Edit Artikel</h1>
              <PostForm
                initialPost={post}
                rows={8}
                onCancel={() => setIsEditing(false)}
                onSuccess={(updatedPost, message) => {
                  setPost(updatedPost);
                  setIsEditing(false);
                  setFeedback({ type: "success", message });
                  router.refresh();
                }}
              />
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold md:text-3xl">{post.title}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-base-content/60">
                <span>
                  Penulis: {post.user?.name || `User #${post.user_id}`}
                </span>
                {post.slug && (
                  <>
                    <span>•</span>
                    <span className="font-mono">{post.slug}</span>
                  </>
                )}
              </div>
              <div className="divider my-4" />
              <div className="whitespace-pre-line text-base leading-relaxed">
                {post.content}
              </div>
            </>
          )}
        </div>
      </div>

      <DeletePostModal
        post={showDeleteModal ? post : null}
        deleting={deleting}
        onCancel={() => {
          if (!deleting) setShowDeleteModal(false);
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
}