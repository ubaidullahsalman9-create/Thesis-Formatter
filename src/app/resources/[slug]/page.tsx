import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { RESOURCE_GUIDES, getResourceBySlug } from "@/data/resources";
import { SITE_CONFIG } from "@/config/site";

export function generateStaticParams() {
  return RESOURCE_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getResourceBySlug(slug);
  if (!guide) return { title: "Guide Not Found" };
  return {
    title: guide.metaTitle,
    description: guide.metaDescription,
    alternates: { canonical: `/resources/${guide.slug}/` },
  };
}

export default async function ResourceGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getResourceBySlug(slug);
  if (!guide) notFound();

  const related = guide.relatedSlugs
    .map((s) => getResourceBySlug(s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.metaDescription,
    dateModified: guide.updatedAt,
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.baseUrl,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_CONFIG.baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Resources",
        item: `${SITE_CONFIG.baseUrl}/resources/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: guide.title,
        item: `${SITE_CONFIG.baseUrl}/resources/${guide.slug}/`,
      },
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-[#6b7280]">
        <Link href="/" className="hover:text-[#111827]">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link href="/resources/" className="hover:text-[#111827]">
          Resources
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-medium text-[#111827]">{guide.primaryTopic}</span>
      </nav>

      <h1 className="mt-4 font-editorial text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
        {guide.title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#4b5563]">{guide.summary}</p>

      <div className="mt-5 rounded-md border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
        <strong>Note:</strong> {guide.precedenceNote}
      </div>

      <div className="mt-8 space-y-6">
        {guide.steps.map((step, idx) => (
          <section key={idx} className="rounded-lg border border-[#e5e4df] bg-white p-6">
            <h2 className="font-editorial text-xl font-semibold text-[#111827]">
              {step.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">{step.body}</p>
            {step.details && step.details.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-sm text-[#4b5563]">
                {step.details.map((d, i) => (
                  <li key={i}>• {d}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {guide.referenceTable && (
        <section className="mt-8">
          <h2 className="font-editorial text-xl font-semibold text-[#111827]">
            {guide.referenceTable.caption}
          </h2>
          <div className="mt-3 overflow-hidden rounded-lg border border-[#e5e4df] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e5e4df] bg-[#faf9f6] text-xs font-semibold text-[#111827]">
                <tr>
                  {guide.referenceTable.headers.map((h, i) => (
                    <th key={i} className="px-4 py-2.5">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e4df] text-[#4b5563]">
                {guide.referenceTable.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-2.5">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {guide.example && (
        <section className="mt-8 rounded-lg border border-[#e5e4df] bg-white p-6">
          <h2 className="font-editorial text-lg font-semibold text-[#111827]">
            {guide.example.title}
          </h2>
          <pre className="mt-3 whitespace-pre-wrap rounded-md bg-[#faf9f6] p-4 font-sans text-xs leading-relaxed text-[#374151] border border-[#e5e4df]">
            {guide.example.content}
          </pre>
        </section>
      )}

      {guide.troubleshooting && guide.troubleshooting.length > 0 && (
        <section className="mt-8 rounded-lg border border-[#e5e4df] bg-white p-6">
          <h2 className="font-editorial text-lg font-semibold text-[#111827]">
            Common Word troubleshooting
          </h2>
          <dl className="mt-3 space-y-4 text-sm">
            {guide.troubleshooting.map((item, i) => (
              <div key={i}>
                <dt className="font-semibold text-[#111827]">{item.issue}</dt>
                <dd className="mt-1 text-[#4b5563]">{item.fix}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {guide.references && guide.references.length > 0 && (
        <section className="mt-8 rounded-lg border border-[#e5e4df] bg-[#faf9f6] p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">
            Authoritative references
          </h2>
          <ul className="mt-2.5 space-y-1.5 text-xs">
            {guide.references.map((ref, i) => (
              <li key={i}>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#1e3a5f] hover:underline"
                >
                  {ref.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Tool CTA */}
      <div className="mt-10 flex flex-col justify-between gap-4 rounded-lg border border-[#e5e4df] bg-[#1e3a5f] p-6 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="font-editorial text-xl font-semibold">
            Format your Word thesis with {SITE_CONFIG.brandName}
          </h2>
          <p className="mt-1 text-xs text-blue-100">
            Check margins, typography, headings, and page numbering privately on your
            device.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            href="/thesis-formatting-checker/"
            className="rounded-md border border-white/30 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
          >
            Check formatting
          </Link>
          <Link
            href="/thesis-formatter/"
            className="inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-2 text-xs font-medium text-[#1e3a5f] hover:bg-blue-50"
          >
            Format my thesis
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Related Guides */}
      {related.length > 0 && (
        <section className="mt-10 border-t border-[#e5e4df] pt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#6b7280]">
            Related formatting guides
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/resources/${r.slug}/`}
                className="rounded-lg border border-[#e5e4df] bg-white p-4 text-xs hover:border-[#1e3a5f]"
              >
                <p className="font-semibold text-[#111827]">{r.title}</p>
                <p className="mt-1 text-[#4b5563]">Read guide →</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
