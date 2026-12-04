"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Post } from "@/lib/type";

interface PostFormProps {
  initialPost?: Post | null;
  onSuccess?: (savedPost: Post, message: string) => void;
  onCancel?: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  rows?: number;
}

export default function PostForm({
  initialPost = null,
  onSuccess,
  onCancel,
  submitLabel,
  cancelLabel = "Batal",
  rows = 6,
}: PostFormProps) {
  const router = useRouter();
  const isEditMode = Boolean(initialPost?.id);

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});


  useEffect(() => {
     let active = true;
  
      const timer = setTimeout(() => {
        if (!active) return;
        setTitle(initialPost?.title ?? "");
    setContent(initialPost?.content ?? "");
    setErrorMessage(null);
    setFieldErrors({});
      }, 0);
  
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }, [initialPost]);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setFieldErrors({});

    const endpoint = isEditMode ? `/api/posts/${initialPost!.id}` : "/api/posts";
    const method = isEditMode ? "PUT" : "POST";

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          content,
        }),
      });

      const json = await res.json();

      if (res.status === 401) {
        router.push("/login");
        router.refresh();
        return;
      }

      if (!res.ok || json.statusResult === false) {
        setErrorMessage(json.message || "Gagal menyimpan artikel");
        if (json.errors) {
          setFieldErrors(json.errors);
        }
        setSubmitting(false);
        return;
      }

      const savedPost: Post =
        json?.data?.post ??
        (json?.data?.id ? json.data : undefined) ?? {
          ...(initialPost as Post),
          title: title.trim(),
          content,
        };

      const successMsg =
        json.message ||
        (isEditMode ? "Artikel berhasil diperbarui" : "Artikel berhasil dipublikasikan");

      if (!isEditMode) {
        setTitle("");
        setContent("");
      }

      setSubmitting(false);

      if (onSuccess) {
        onSuccess(savedPost, successMsg);
      } else {
        router.push("/my-posts");
        router.refresh();
      }
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat menyimpan artikel.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <div role="alert" className="alert alert-error text-sm">
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="form-control">
        <label className="label" htmlFor="post-form-title">
          <span className="label-text font-medium">Judul Artikel</span>
        </label>
        <input
          id="post-form-title"
          type="text"
          placeholder="Contoh: Panduan Instalasi Next.js"
          className={`input input-bordered w-full ${
            fieldErrors.title ? "input-error" : ""
          }`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        {fieldErrors.title && (
          <span className="mt-1 text-xs text-error">
            {fieldErrors.title[0]}
          </span>
        )}
      </div>

      <div className="form-control">
        <label className="label" htmlFor="post-form-content">
          <span className="label-text font-medium">Isi Artikel</span>
        </label>
        <textarea
          id="post-form-content"
          rows={rows}
          placeholder="Tulis konten artikel secara lengkap..."
          className={`textarea textarea-bordered w-full ${
            fieldErrors.content ? "textarea-error" : ""
          }`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
        {fieldErrors.content && (
          <span className="mt-1 text-xs text-error">
            {fieldErrors.content[0]}
          </span>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={submitting}
          >
            {cancelLabel}
          </button>
        )}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="loading loading-spinner loading-sm" />
              Menyimpan...
            </>
          ) : (
            submitLabel || (isEditMode ? "Simpan Perubahan" : "Publikasikan Artikel")
          )}
        </button>
      </div>
    </form>
  );
}