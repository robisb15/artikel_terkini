import React, { Suspense } from "react";
import PostDetailClient from "@/components/posts/post-detail";

interface PostDetailPageProps {
  params: Promise<{ id: string }>;
}

async function PostDetailLoader({ params }: PostDetailPageProps) {
  const { id } = await params;

  return <PostDetailClient postId={id} />;
}

function PostDetailFallback() {
  return (
    <div className="flex justify-center py-20">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );
}

export default function PostDetailPage({ params }: PostDetailPageProps) {
  return (
    <Suspense fallback={<PostDetailFallback />}>
      <PostDetailLoader params={params} />
    </Suspense>
  );
}