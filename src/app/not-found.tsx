import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap page">
      <p className="eyebrow">Missing page</p>
      <h1>That page is not on the desk.</h1>
      <p className="lede">The address does not match a public page, a letter, or an admin screen.</p>
      <p>
        <Link className="btn btn-primary" href="/">
          Back to the front
        </Link>
      </p>
    </main>
  );
}
