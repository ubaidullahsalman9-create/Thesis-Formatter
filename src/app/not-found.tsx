import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#4338ca]">
        404 — Page not found
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-[#0f172a]">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#334155]">
        The page you requested may have moved or does not exist. You can return to the
        homepage or open the thesis formatter directly.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg border border-[#e2e8f0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0f172a] hover:bg-[#f8fafc]"
        >
          Back to home
        </Link>
        <Link
          href="/thesis-formatter/"
          className="rounded-lg bg-[#4338ca] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3730a3]"
        >
          Open formatter
        </Link>
      </div>
    </div>
  );
}
