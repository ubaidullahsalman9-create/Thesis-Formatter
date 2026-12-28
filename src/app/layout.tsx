import type { Metadata } from "next";
import Script from "next/script";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: {
    default: `Online Thesis & Dissertation Formatter | ${SITE_CONFIG.brandName}`,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description:
    "Format your thesis or dissertation according to university requirements. Check margins, headings, fonts, spacing, and page numbering with ThesisAlign.",
  metadataBase: new URL(SITE_CONFIG.baseUrl),
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: `Online Thesis & Dissertation Formatter | ${SITE_CONFIG.brandName}`,
    description:
      "Format your thesis or dissertation according to university requirements. Check margins, headings, fonts, spacing, and page numbering with ThesisAlign.",
    url: SITE_CONFIG.baseUrl,
    siteName: SITE_CONFIG.brandName,
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ThesisAlign — Online Thesis & Dissertation Formatter",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Online Thesis & Dissertation Formatter | ${SITE_CONFIG.brandName}`,
    description:
      "Format your thesis or dissertation according to university requirements with ThesisAlign.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.brandName,
    url: SITE_CONFIG.baseUrl,
    logo: `${SITE_CONFIG.baseUrl}/favicon.svg`,
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.brandName,
    url: SITE_CONFIG.baseUrl,
  };

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#f8fafc] text-[#334155]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-5ZJVWC4C"
          strategy="afterInteractive"
        />
        <Script id="google-tag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
      </body>
    </html>
  );
}
