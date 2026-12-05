import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from Lumen Desk on sorting mail before you answer it.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <article className="wrap page">
      <p className="eyebrow">Journal</p>
      <h1>Notes from the desk.</h1>
      <div className="grid-2" style={{ marginTop: "1rem" }}>
        {posts.map((post) => (
          <article className="card" key={post.id}>
            <p className="kicker">{formatDay(post.publishedAt)} · {post.authorName}</p>
            <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
            <p>{post.excerpt}</p>
            <Link href={`/blog/${post.slug}`}>Continue reading</Link>
          </article>
        ))}
      </div>
      {posts.length === 0 ? <p className="empty">No published notes yet.</p> : null}
    </article>
  );
}
