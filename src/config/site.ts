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
    primary: "#1e3a5f",
    background: "#faf9f6",
    text: "#111827",
  },
  privacyPolicyUpdatedAt: "2026-12-27",
  termsUpdatedAt: "2026-12-27",
} as const;

export function canonicalUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_CONFIG.baseUrl}${clean}`;
}
