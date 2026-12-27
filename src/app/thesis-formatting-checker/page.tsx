import type { Metadata } from "next";
import { WorkspaceApp } from "@/components/WorkspaceApp";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: {
    absolute: `Free Thesis Formatting Checker Online | ${SITE_CONFIG.brandName}`,
  },
  description:
    "Check your Word (.docx) thesis for margin, paper size, font, line spacing, heading, and reference formatting issues privately with ThesisAlign.",
  alternates: { canonical: "/thesis-formatting-checker/" },
};

export default function ThesisFormattingCheckerPage() {
  return <WorkspaceApp initialMode="checker" />;
}
