"use client";

import React from "react";
import { Post } from "@/lib/type";

interface DeletePostModalProps {
  post: Post | null;
  deleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeletePostModal({
  post,
  deleting,
  onConfirm,
  onCancel,
}: DeletePostModalProps) {
  if (!post) return null;

  return (
    <dialog className="modal modal-open">
      <div className="modal-box max-w-md">
        <h3 className="text-lg font-bold text-error">Konfirmasi Hapus Artikel</h3>
        <p className="mt-2 text-sm text-base-content/80">
          Apakah Anda yakin ingin menghapus artikel berikut? Tindakan ini tidak
          dapat dibatalkan.
        </p>

        <div className="mt-3 rounded-box border border-base-300 bg-base-200/70 p-3">
          <p className="font-semibold text-base-content">{post.title}</p>
          {post.slug && (
            <p className="mt-0.5 font-mono text-xs text-base-content/60">
              {post.slug}
            </p>
          )}
        </div>

        <div className="modal-action">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={deleting}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn btn-error btn-sm"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Menghapus...
              </>
            ) : (
              "Ya, Hapus"
            )}
          </button>
        </div>
      </div>
      <div
        className="modal-backdrop"
        onClick={() => {
          if (!deleting) onCancel();
        }}
      />
    </dialog>
  );
}