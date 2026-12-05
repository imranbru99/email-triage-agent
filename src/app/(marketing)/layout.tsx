import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSession } from "@/lib/auth";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <SiteHeader signedIn={Boolean(session)} />
      <main id="content">{children}</main>
      <SiteFooter />
    </>
  );
}
