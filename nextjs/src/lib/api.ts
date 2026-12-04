import { PaginatedPosts, Post } from "@/lib/type";

const PUBLIC_API_URL =
  process.env.LARAVEL_API_URL || "http://127.0.0.1:8000/api";

export interface FetchPublicPostsParams {
  page?: number;
  perPage?: number;
  search?: string;
}

export async function fetchPublicPosts({
  page = 1,
  search = "",
}: FetchPublicPostsParams = {}): Promise<PaginatedPosts> {
  const params = new URLSearchParams({
    page: String(page),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const res = await fetch(`${PUBLIC_API_URL}/posts?${params.toString()}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 60 },
  });

  const raw = await res.json();

  if (!res.ok || raw?.statusResult === false) {
    throw new Error(raw?.message || "Gagal memuat daftar artikel");
  }

  return raw.data as PaginatedPosts;
}

export async function fetchPublicPostDetail(idOrSlug: string): Promise<Post> {
  const res = await fetch(`${PUBLIC_API_URL}/posts/${idOrSlug}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 60 },
  });

  const raw = await res.json();
  if (!res.ok || raw?.statusResult === false) {
      throw new Error(raw?.message || "Artikel tidak ditemukan");
    }
    
    const postData: Post | undefined =
    raw?.data ?? (raw?.data?.id ? raw.data : undefined);

  if (!postData || !postData.id) {
    throw new Error("Format data detail artikel tidak sesuai");
  }

  return postData;
}