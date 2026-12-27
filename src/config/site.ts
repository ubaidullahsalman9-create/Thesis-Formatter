export const SITE_CONFIG = {
  brandName: "ThesisAlign",
  tagline: "Format with confidence.",
  productCategory: "Online Thesis & Dissertation Formatter",
  baseUrl: "https://thesisalign.com",
  // Contact mailbox must be configured by the site owner before public launch.
  contactEmailConfigured: false,
  contactEmail: "support@thesisalign.com",
  // Optional verification tokens (leave empty until verified in Search Console / Bing)
  googleSiteVerification: "",
  bingSiteVerification: "",
  colors: {
    navy: "#172554",
    primary: "#4338ca",
    primaryHover: "#3730a3",
    primarySoft: "#eef2ff",
    background: "#f8fafc",
    surface: "#ffffff",
    heading: "#0f172a",
    body: "#334155",
    muted: "#64748b",
    border: "#e2e8f0",
  },
  privacyPolicyUpdatedAt: "2026-12-28",
  termsUpdatedAt: "2026-12-28",
} as const;

export function canonicalUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_CONFIG.baseUrl}${clean}`;
}
