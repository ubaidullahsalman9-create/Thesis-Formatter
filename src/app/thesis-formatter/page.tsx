import type { Metadata } from "next";
import { WorkspaceApp } from "@/components/WorkspaceApp";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: {
    absolute: `Thesis Formatting Tool for Word Documents | ${SITE_CONFIG.brandName}`,
  },
  description:
    "Use ThesisAlign's thesis formatting tool to apply university margins, typography, headings, and page numbering to your Word (.docx) document on your device.",
  alternates: { canonical: "/thesis-formatter/" },
};

export default function ThesisFormatterPage() {
  return <WorkspaceApp initialMode="formatter" />;
}
