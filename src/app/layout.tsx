import type { Metadata } from "next";
import { Figtree, Newsreader } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Lumen Desk · AI Email Triage + Draft Reply Agent",
    template: "%s · Lumen Desk",
  },
  description:
    "Lumen Desk labels pasted email as urgent, finance, scheduling, newsletter, or personal, then drafts a reply from the first question. Built for professionals, assistants, and admins.",
  applicationName: "Lumen Desk",
  openGraph: {
    title: "Lumen Desk · AI Email Triage + Draft Reply Agent",
    description:
      "Paste a letter. Keyword rules set the label and priority. The draft greets the sender, answers the first question, and signs off in the tone you choose.",
    url: siteUrl,
    siteName: "Lumen Desk",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const dynamic = "force-dynamic";

const themeScript = `(function(){try{var t=localStorage.getItem("lumen-theme");if(t!=="light"&&t!=="dark")t="system";var dark=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark);document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${figtree.variable} ${newsreader.variable}`}>
        <Script id="lumen-theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
