import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { prisma } from "@/lib/prisma";
import { deleteMedia, saveMedia } from "@/server/admin-actions";

export const metadata = { title: "Media" };

export default async function MediaPage() {
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <section className="page">
      <PageHeader eyebrow="Studio" title="Media" lede="Assets are URL records on this site, such as the brand mark. This build does not upload binary files." />
      <ActionForm action={saveMedia} submitLabel="Register asset" className="form-grid card">
        <Field label="Filename" name="filename" required />
        <Field label="Path" name="url" required placeholder="/brand/mark.svg" />
        <Field label="MIME type" name="mimeType" defaultValue="image/svg+xml" />
        <Field label="Alt text" name="alt" />
      </ActionForm>
      <div className="table-wrap" style={{ marginTop: "1rem" }}>
        <table className="data">
          <thead><tr><th>File</th><th>Path</th><th>Type</th><th></th></tr></thead>
          <tbody>
            {assets.map((asset) => (
              <tr key={asset.id}>
                <td>{asset.filename}<div className="hint">{asset.alt}</div></td>
                <td><a href={asset.url}>{asset.url}</a></td>
                <td>{asset.mimeType}</td>
                <td><ConfirmSubmit action={deleteMedia} fields={{ id: asset.id }} label="Remove" confirm="Remove this asset record?" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
