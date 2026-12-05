import Link from "next/link";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { prisma } from "@/lib/prisma";
import { formatDay } from "@/lib/format";
import { deletePost } from "@/server/admin-actions";

export const metadata = { title: "Journal admin" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <section className="page">
      <PageHeader eyebrow="Studio" title="Journal" lede="Published notes appear on the public journal and in the sitemap." actions={<Link className="btn btn-primary" href="/admin/blog/new">New note</Link>} />
      <QueryBanner error={params.error} />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Title</th><th>Slug</th><th>State</th><th>Updated</th><th></th></tr></thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td><Link className="subject-link" href={`/admin/blog/${post.id}`}>{post.title}</Link></td>
                <td>{post.slug}</td>
                <td>{post.published ? "Published" : "Hidden"}</td>
                <td>{formatDay(post.updatedAt)}</td>
                <td><ConfirmSubmit action={deletePost} fields={{ id: post.id }} label="Delete" confirm="Delete this note?" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
