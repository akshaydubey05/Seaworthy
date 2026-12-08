import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container flex min-h-[70vh] items-center py-16">
      <div className="panel ticks mx-auto w-full max-w-xl p-8 sm:p-10">
        <h1 className="text-[clamp(1.8rem,4vw,2.6rem)]">That page is not here.</h1>
        <p className="num mt-3 text-sm text-muted">404</p>
        <p className="mt-4 text-[15px] leading-7 text-ink-2">
          The report may have expired, or the link is incorrect. Run a fresh scan to create a new receipt.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/#scan" className="btn btn-primary">Run fast scan</Link>
          <Link href="/" className="btn btn-secondary">Back to Seaworthy</Link>
        </div>
      </div>
    </main>
  );
}
