import React, { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import MyPostsManager from "@/components/posts/post-manager";
import { User } from "@/lib/type";

const LARAVEL_API_URL =
  process.env.LARAVEL_API_URL || "http://127.0.0.1:8000/api";
const COOKIE_NAME = "sanctum_token";

async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  try {
    const res = await fetch(`${LARAVEL_API_URL}/auth/me`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!res.ok) return null;

    const json = await res.json();
    return json?.data?.user ?? json?.data ?? null;
  } catch {
    return null;
  }
}

async function MyPostsContent() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login?callbackUrl=/my-posts");
  }

  return <MyPostsManager currentUser={currentUser} />;
}

function MyPostsFallback() {
  return (
    <div className="flex justify-center py-20">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );
}

export default function MyPostsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 lg:px-8">
      <Suspense fallback={<MyPostsFallback />}>
        <MyPostsContent />
      </Suspense>
    </div>
  );
}