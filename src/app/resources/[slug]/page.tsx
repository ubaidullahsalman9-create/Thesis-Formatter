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
    <article className="mx-auto max-w-[820px] px-4 py-12 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-[#64748b]">
        <Link href="/" className="hover:text-[#0f172a]">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link href="/resources/" className="hover:text-[#0f172a]">
          Resources
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-[#0f172a]">{guide.primaryTopic}</span>
      </nav>

      <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
        {guide.title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#334155]">{guide.summary}</p>
      <p className="mt-2 text-xs text-[#64748b]">Last updated: {guide.updatedAt}</p>

      <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-[#b45309]">
        <strong>University precedence:</strong> {guide.precedenceNote}
      </div>

      {/* In-guide contents navigation */}
      <nav
        aria-label="Guide contents"
        className="mt-6 rounded-xl border border-[#e2e8f0] bg-white p-4"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
          In this guide
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-[#4338ca]">
          {guide.steps.map((step, idx) => (
            <li key={idx}>
              <a href={`#step-${idx + 1}`} className="hover:underline">
                {step.heading}
              </a>
            </li>
          ))}
          {guide.troubleshooting && guide.troubleshooting.length > 0 && (
            <li>
              <a href="#troubleshooting" className="hover:underline">
                Troubleshooting
              </a>
            </li>
          )}
        </ul>
      </nav>

      <div className="mt-8 space-y-6">
        {guide.steps.map((step, idx) => (
          <section
            key={idx}
            id={`step-${idx + 1}`}
            className="rounded-xl border border-[#e2e8f0] bg-white p-6"
          >
            <h2 className="font-heading text-xl font-bold text-[#0f172a]">
              {step.heading}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
              {step.body}
            </p>
            {step.details && step.details.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-sm text-[#334155]">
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
          <h2 className="font-heading text-xl font-bold text-[#0f172a]">
            {guide.referenceTable.caption}
          </h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold text-[#0f172a]">
                  <tr>
                    {guide.referenceTable.headers.map((h, i) => (
                      <th key={i} className="px-4 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0] text-[#334155]">
                  {guide.referenceTable.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-3">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {guide.example && (
        <section className="mt-8 rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            {guide.example.title}
          </h2>
          <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4 font-sans text-xs leading-relaxed text-[#334155]">
            {guide.example.content}
          </pre>
        </section>
      )}

      {guide.troubleshooting && guide.troubleshooting.length > 0 && (
        <section
          id="troubleshooting"
          className="mt-8 rounded-xl border border-[#e2e8f0] bg-white p-6"
        >
          <h2 className="font-heading text-lg font-bold text-[#0f172a]">
            Common Word troubleshooting
          </h2>
          <dl className="mt-4 space-y-4 text-sm">
            {guide.troubleshooting.map((item, i) => (
              <div key={i}>
                <dt className="font-semibold text-[#0f172a]">{item.issue}</dt>
                <dd className="mt-1 text-[#334155]">{item.fix}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {guide.references && guide.references.length > 0 && (
        <section className="mt-8 rounded-xl border border-[#e2e8f0] bg-white p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
            Authoritative references
          </h2>
          <ul className="mt-2.5 space-y-1.5 text-xs">
            {guide.references.map((ref, i) => (
              <li key={i}>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#4338ca] hover:underline"
                >
                  {ref.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Tool CTA */}
      <div className="mt-10 flex flex-col justify-between gap-4 rounded-xl bg-[#172554] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-heading text-xl font-bold text-white">
            Format your Word thesis with {SITE_CONFIG.brandName}
          </h2>
          <p className="mt-1 text-xs text-[#cbd5e1]">
            Check margins, typography, headings, and page numbering privately on your
            device.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            href="/thesis-formatting-checker/"
            className="rounded-lg border border-white/30 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            Check formatting
          </Link>
          <Link
            href="/thesis-formatter/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4338ca] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730a3]"
          >
            Format my thesis
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Related Guides */}
      {related.length > 0 && (
        <section className="mt-10 border-t border-[#e2e8f0] pt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
            Related formatting guides
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/resources/${r.slug}/`}
                className="rounded-xl border border-[#e2e8f0] bg-white p-4 text-xs transition-colors hover:border-[#4338ca]"
              >
                <p className="font-heading font-semibold text-[#0f172a]">{r.title}</p>
                <p className="mt-1.5 font-medium text-[#4338ca]">Read guide →</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
