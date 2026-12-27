import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">
        404 — Page not found
      </p>
      <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#111827] sm:text-4xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4b5563]">
        The page you requested may have moved or is no longer available. You can open
        the formatter directly or browse our university guidelines.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/thesis-formatter/"
          className="inline-flex items-center gap-2 rounded-md bg-[#1e3a5f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#152b47]"
        >
          Format my thesis
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/"
          className="rounded-md border border-[#d1d5db] bg-white px-5 py-2.5 text-sm font-medium text-[#111827] hover:bg-[#f9fafb]"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
