import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/rich-text";
import { prisma } from "@/lib/prisma";
import { formatDay } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) return { title: "Note" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();
  return (
    <article className="wrap-narrow page">
      <p className="eyebrow">{formatDay(post.publishedAt)} · {post.authorName}</p>
      <h1>{post.title}</h1>
      <p className="lede">{post.excerpt}</p>
      <RichText content={post.content} />
      <p style={{ marginTop: "1.5rem" }}>
        <Link href="/blog">All notes</Link>
      </p>
    </article>
  );
}
