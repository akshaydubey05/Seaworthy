import Link from "next/link";
import { site, mailto } from "@/lib/site";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/" className="label inline-flex min-h-9 items-center hover:text-ink">
            Back to Seaworthy
          </Link>
          <h1 className="mt-8 text-[clamp(2rem,5vw,3.5rem)]">{title}</h1>
          <p className="label mt-3 text-sm">Last updated: {site.legalUpdated}</p>
          {intro && <p className="lead mt-6">{intro}</p>}
          <div className="prose mt-10 space-y-6 border-t border-rule-2 pt-8">{children}</div>
          <p className="label mt-8 border-t border-rule pt-6">
            Questions about this page? Email{" "}
            <a className="text-ink underline decoration-rule-2 underline-offset-2 hover:text-accent" href={mailto(site.contactEmail)}>
              {site.contactEmail}
            </a>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-title text-ink">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}
