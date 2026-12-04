import Link from "next/link";
import { Post } from "@/lib/type";

interface PostCardProps {
  post: Post;
}

function formatDate(dateString?: string): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function createExcerpt(content: string, maxLength = 130): string {
  const cleanText = content.trim();
  if (cleanText.length <= maxLength) return cleanText;
  return `${cleanText.slice(0, maxLength).trimEnd()}...`;
}

export default function PostCard({ post }: PostCardProps) {
  const formattedDate = formatDate(post.created_at);
  const authorName = post.user?.name || `Penulis #${post.user_id}`;

  return (
    <article className="card h-full border border-base-content/10 bg-base-100 shadow-md transition-shadow duration-300 hover:shadow-lg">
      <div className="flex items-center justify-between gap-3 px-4 pt-3 text-xs text-base-content/60">
        <span className="badge badge-outline badge-sm">Artikel</span>
        {post.created_at ? (
          <time dateTime={post.created_at}>{formattedDate}</time>
        ) : (
          <span>#{post.id}</span>
        )}
      </div>

      <div className="card-body flex flex-col justify-between pt-3">
        <div>
          <h2 className="card-title line-clamp-2 text-lg">{post.title}</h2>
          <p className="mt-2 text-sm text-base-content/75">
            {createExcerpt(post.content)}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-base-200 pt-3">
          <span className="truncate text-xs text-base-content/60">
            Oleh <strong className="font-medium text-base-content/80">{authorName}</strong>
          </span>

          <div className="card-actions shrink-0">
            <Link href={`/posts/${post.id}`} className="btn btn-primary btn-sm">
              Baca Selengkapnya
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}