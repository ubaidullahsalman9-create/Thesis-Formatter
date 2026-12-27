export interface ResourceGuide {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  primaryTopic: string;
  summary: string;
  updatedAt: string;
  precedenceNote: string;
  steps: Array<{
    heading: string;
    body: string;
    details?: string[];
  }>;
  referenceTable?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  relatedSlugs: string[];
}

export const RESOURCE_GUIDES: ResourceGuide[] = [
  {
    slug: "how-to-format-a-thesis-in-word",
    title: "How to Format a Thesis in Microsoft Word",
    metaTitle: "How to Format a Thesis in Microsoft Word",
    metaDescription:
      "Step-by-step guide to setting up margins, styles, section breaks, page numbers, and a table of contents for a graduate thesis in Word.",
    primaryTopic: "How to format a thesis in Word",
    summary:
      "Set up your Word thesis cleanly using built-in styles, section breaks, and automated lists so your document stays stable across revisions.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Always check your graduate school's official formatting manual first. University-specific rules take precedence over general Word defaults.",
    steps: [
      {
        heading: "1. Configure paper size and margins before writing",
        body: "Most US universities require US Letter (8.5 × 11 inches) with at least 1-inch margins on all four sides.",
        details: [
          "Open Layout → Size → Letter (8.5\" × 11\").",
          "Open Layout → Margins → Normal (1\" all sides) or Custom Margins if your school requires a wider left binding margin.",
        ],
      },
      {
        heading: "2. Modify built-in Styles instead of formatting paragraphs manually",
        body: "Using Word's Normal, Heading 1, Heading 2, and Heading 3 styles keeps typography consistent and enables an automatic Table of Contents.",
        details: [
          "Right-click Normal in the Home → Styles gallery and select Modify.",
          "Set your university's approved font (commonly Times New Roman 12 pt or Arial 12 pt), alignment, and line spacing (typically 2.0 double-spaced).",
        ],
      },
      {
        heading: "3. Separate front matter from Chapter 1 with a Next Page section break",
        body: "A Next Page section break lets you use lowercase Roman numerals (i, ii, iii) in preliminary pages and restart Arabic numbering at 1 on Chapter 1.",
        details: [
          "Place your cursor at the end of your last preliminary page.",
          "Go to Layout → Breaks → Next Page.",
          "In the Chapter 1 footer, disable Link to Previous before changing the number format to 1, 2, 3.",
        ],
      },
      {
        heading: "4. Update dynamic fields before exporting to PDF",
        body: "Before final submission, press Ctrl+A then F9 in Word to refresh page numbers across your Table of Contents, List of Figures, and List of Tables.",
      },
    ],
    relatedSlugs: [
      "thesis-formatting-guide",
      "thesis-page-numbering",
      "thesis-formatting-checklist",
    ],
  },
  {
    slug: "thesis-formatting-guide",
    title: "Complete Thesis Formatting Guide",
    metaTitle: "Complete Thesis Formatting Guide for Graduate Students",
    metaDescription:
      "Understand standard university thesis formatting rules covering paper size, margins, fonts, line spacing, headings, and preliminary pages.",
    primaryTopic: "Thesis formatting guide",
    summary:
      "An overview of the core layout rules graduate schools inspect during format review, and where university requirements commonly differ.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Graduate school requirements vary by institution and degree. Always verify your department's latest handbook.",
    steps: [
      {
        heading: "Standard vs. university-specific rules",
        body: "While most US universities share baseline conventions—US Letter paper, 12 pt body text, and 1-inch minimum margins—critical details differ by school.",
        details: [
          "University of Florida requires strictly left-aligned body text, non-bold ALL CAPS major headings, and continuous Arabic page numbering.",
          "University of Michigan (Rackham) requires a 2-inch top margin on the Title Page and the first page of each chapter.",
          "Texas A&M recommends Arial 12 pt in its official Word template for digital accessibility.",
        ],
      },
      {
        heading: "Preliminary page order",
        body: "Most theses place the Title Page first, followed by Copyright (if applicable), Dedication, Acknowledgements, Table of Contents, Lists of Tables and Figures, and Abstract.",
      },
    ],
    referenceTable: {
      caption: "Common graduate thesis formatting baselines",
      headers: ["Element", "Typical US Standard", "Common Exceptions"],
      rows: [
        ["Paper Size", "US Letter (8.5\" × 11\")", "A4 (8.27\" × 11.69\") outside US"],
        ["Margins", "1.0\" on all sides", "2.0\" chapter top (UMich), 1.5\" left (bound)"],
        ["Body Font", "Times New Roman 12 pt", "Arial 12 pt (TAMU), 10–12 pt (OSU)"],
        ["Line Spacing", "Double (2.0x)", "1.5x permitted at UT Austin & UMich"],
      ],
    },
    relatedSlugs: [
      "how-to-format-a-thesis-in-word",
      "thesis-margins",
      "thesis-heading-format",
    ],
  },
  {
    slug: "thesis-page-numbering",
    title: "Thesis Page Numbering in Word (Roman & Arabic)",
    metaTitle: "Thesis Page Numbering in Word: Roman & Arabic Numerals",
    metaDescription:
      "Learn how to set up lowercase Roman numerals for preliminary pages and restart Arabic page numbering at 1 on Chapter 1 in Microsoft Word.",
    primaryTopic: "Thesis page numbering",
    summary:
      "Configure Word section breaks, Different First Page, and Link to Previous so your title page is unnumbered, front matter uses Roman numerals, and Chapter 1 starts at 1.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Most US universities use Roman numerals for front matter, but some (such as the University of Florida) use continuous Arabic numerals throughout.",
    steps: [
      {
        heading: "1. Suppress the page number on the Title Page",
        body: "Double-click the footer on page 1, open Header & Footer, and check Different First Page. The title page counts as page i without displaying a number.",
      },
      {
        heading: "2. Format preliminary pages as lowercase Roman numerals",
        body: "On page ii, go to Header & Footer → Page Number → Format Page Numbers, choose i, ii, iii..., and set Start at i.",
      },
      {
        heading: "3. Insert a Next Page section break before Chapter 1",
        body: "At the end of your final preliminary page, select Layout → Breaks → Next Page.",
      },
      {
        heading: "4. Unlink the Chapter 1 footer and restart at Arabic 1",
        body: "Double-click the Chapter 1 footer, turn OFF Link to Previous, then set Format Page Numbers to 1, 2, 3... with Start at 1.",
      },
    ],
    relatedSlugs: [
      "dissertation-page-numbering",
      "thesis-table-of-contents",
      "how-to-format-a-thesis-in-word",
    ],
  },
  {
    slug: "dissertation-page-numbering",
    title: "Dissertation Page Numbering Guide",
    metaTitle: "Dissertation Page Numbering Guide (Front Matter & Chapters)",
    metaDescription:
      "Solve common dissertation pagination problems in Word, including landscape pages, appendices, copyright pages, and multi-section numbering.",
    primaryTopic: "Dissertation page numbering",
    summary:
      "Keep dissertation page numbers continuous across landscape figure pages, multi-chapter sections, references, and appendices.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Verify whether your graduate school counts the Copyright Page in pagination (most count the Title Page as i and exclude or leave the Copyright Page unnumbered).",
    steps: [
      {
        heading: "Handling landscape tables and figures",
        body: "When you add a landscape section for a wide table, keep Link to Previous turned ON for the footer or manually verify that Continue from previous section is selected under Format Page Numbers.",
      },
      {
        heading: "Continuing numbering through references and appendices",
        body: "Main body Arabic numbering (1, 2, 3...) must continue uninterrupted through References and all Appendices. Never restart numbering at Appendix A unless your university explicitly requires it.",
      },
      {
        heading: "Footer distance from edge",
        body: "Keep footer page numbers inside the required margin boundary (typically 0.5\" to 0.75\" from the bottom edge of the page).",
      },
    ],
    relatedSlugs: [
      "thesis-page-numbering",
      "dissertation-formatting-checklist",
      "thesis-margins",
    ],
  },
  {
    slug: "thesis-margins",
    title: "Thesis Margin Requirements in Word",
    metaTitle: "Thesis Margin Requirements & Setup in Word",
    metaDescription:
      "Configure standard 1-inch margins, binding margins, gutter space, and 2-inch chapter-opening top margins in Microsoft Word.",
    primaryTopic: "Thesis margin requirements",
    summary:
      "Understand standard electronic submission margins vs. physical binding margins, and keep figures, tables, and footnotes inside the text area.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Electronic submissions generally require uniform 1.0\" margins, while printed/bound copies or specific schools (e.g., UMich Rackham 2.0\" chapter top) have special rules.",
    steps: [
      {
        heading: "Uniform 1-inch margins for electronic submission",
        body: "UT Austin, University of Florida, UCLA, Ohio State, and USC require at least 1.0\" on top, bottom, left, and right for standard pages.",
      },
      {
        heading: "Wide tables and figures must stay inside margins",
        body: "Graduate format reviewers frequently return PDFs when a wide figure or table extends into the 1-inch margin. Resize figures or place them on a landscape page.",
      },
      {
        heading: "Apply margins across all sections",
        body: "In Word's Page Setup dialog, set Apply to: Whole document unless you intentionally use a different top margin on preliminary or chapter-opening sections.",
      },
    ],
    relatedSlugs: [
      "thesis-formatting-guide",
      "how-to-format-a-thesis-in-word",
      "thesis-page-numbering",
    ],
  },
  {
    slug: "thesis-table-of-contents",
    title: "How to Build & Update a Thesis Table of Contents",
    metaTitle: "Thesis Table of Contents in Word: Setup & Updates",
    metaDescription:
      "Create an automatic Table of Contents, List of Figures, and List of Tables in Microsoft Word using Heading styles and Captions.",
    primaryTopic: "Thesis table of contents",
    summary:
      "Generate clean, clickable Tables of Contents, Lists of Figures, and Lists of Tables in Word—and remember to update fields before final export.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Check whether your university requires preliminary pages (Acknowledgements, Abstract, List of Figures) to appear in the Table of Contents.",
    steps: [
      {
        heading: "1. Apply Heading 1–3 styles consistently",
        body: "Word builds the Table of Contents from paragraphs styled as Heading 1, Heading 2, and Heading 3 (or custom outline levels). Avoid manually bolding plain Normal paragraphs for headings.",
      },
      {
        heading: "2. Insert an Automatic Table of Contents",
        body: "Place your cursor on the Table of Contents page and select References → Table of Contents → Automatic Table 1 (or Custom Table of Contents).",
      },
      {
        heading: "3. Insert List of Figures and List of Tables using Captions",
        body: "Use References → Insert Caption on every figure and table, then insert each list via References → Insert Table of Figures.",
      },
      {
        heading: "4. Always update fields after formatting",
        body: "Changing margins, fonts, or line spacing shifts page numbers. Open your document in Word, press Ctrl+A then F9, and choose Update entire table.",
      },
    ],
    relatedSlugs: [
      "thesis-heading-format",
      "thesis-page-numbering",
      "thesis-formatting-checklist",
    ],
  },
  {
    slug: "thesis-heading-format",
    title: "Thesis Heading Format & Hierarchy",
    metaTitle: "Thesis Heading Format & Hierarchy in Microsoft Word",
    metaDescription:
      "Format Chapter titles (Heading 1) and section subheadings (Heading 2, Heading 3) consistently for university approval and accessibility.",
    primaryTopic: "Thesis heading format",
    summary:
      "Structure Chapter titles and subheadings with Word styles so your Table of Contents, PDF bookmarks, and screen-reader navigation work reliably.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Some universities restrict heading size or weight—for example, UMich Rackham caps headings at 16 pt, and University of Florida requires non-bold ALL CAPS major headings.",
    steps: [
      {
        heading: "Keep heading levels consistent",
        body: "Every Heading 1 (chapter title) must share the same font, size, alignment, and spacing. Never skip from Heading 1 directly to Heading 3.",
      },
      {
        heading: "Prevent orphaned headings at the bottom of a page",
        body: "Enable Keep with next in Paragraph → Line and Page Breaks on all heading styles so a heading is never stranded alone at the bottom of a page.",
      },
      {
        heading: "Start chapters on a new page",
        body: "Enable Page break before on Heading 1 (instead of pressing Enter repeatedly) so chapters always begin cleanly at the top of a new page.",
      },
    ],
    relatedSlugs: [
      "thesis-table-of-contents",
      "how-to-format-a-thesis-in-word",
      "thesis-formatting-guide",
    ],
  },
  {
    slug: "thesis-title-page",
    title: "Thesis Title Page Format & Required Details",
    metaTitle: "Thesis Title Page Format & Required Details",
    metaDescription:
      "What to include on a university thesis or dissertation title page: exact degree wording, department, committee, date, and pagination rules.",
    primaryTopic: "Thesis title page format",
    summary:
      "Prepare your title page using your graduate school's exact wording, centered layout, and suppressed page number.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Title page wording is strictly regulated by each university. Always copy the exact degree statement from your graduate school's official template.",
    steps: [
      {
        heading: "Essential elements on most US title pages",
        body: "A standard graduate title page includes the full thesis/dissertation title, your legal name as registered with the university, exact degree name, department/school, university name, and graduation month and year.",
      },
      {
        heading: "Page numbering on the title page",
        body: "Nearly all US universities count the title page as page i (or page 1 at UF) but require the page number to be hidden on the title page itself.",
      },
      {
        heading: "Never fabricate committee or approval text",
        body: "If your university requires a separate Approval or Signature page, use the exact names and titles confirmed by your graduate coordinator.",
      },
    ],
    relatedSlugs: [
      "thesis-page-numbering",
      "thesis-formatting-checklist",
      "dissertation-formatting-checklist",
    ],
  },
  {
    slug: "thesis-formatting-checklist",
    title: "Master's Thesis Formatting Checklist",
    metaTitle: "Master's Thesis Formatting Checklist Before Submission",
    metaDescription:
      "Pre-submission checklist for master's theses: margins, fonts, spacing, preliminary pages, references, figures, and PDF export.",
    primaryTopic: "Thesis formatting checklist",
    summary:
      "A practical pre-submission checklist to catch the formatting errors that most commonly delay graduate school approval.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Compare this checklist against your university's official ETD or graduate school review form before uploading your final PDF.",
    steps: [
      {
        heading: "Page layout & typography",
        body: "Confirm paper size (US Letter), margins (at least 1.0\" on all sides), consistent body font and size (typically 12 pt), and uniform body line spacing.",
      },
      {
        heading: "Preliminary pages & pagination",
        body: "Verify title page wording, suppressed page number on page 1, Roman numerals on front matter (where required), and Arabic numeral 1 on Chapter 1.",
      },
      {
        heading: "Final Word & PDF checks",
        body: "Update TOC/List of Figures/List of Tables fields (Ctrl+A → F9), check that all fonts are embedded in your exported PDF, and inspect every page visually.",
      },
    ],
    relatedSlugs: [
      "dissertation-formatting-checklist",
      "how-to-format-a-thesis-in-word",
      "thesis-table-of-contents",
    ],
  },
  {
    slug: "dissertation-formatting-checklist",
    title: "PhD Dissertation Formatting Checklist",
    metaTitle: "PhD Dissertation Formatting Checklist for Final Filing",
    metaDescription:
      "Comprehensive PhD dissertation formatting checklist covering multi-chapter consistency, accessibility, embedded fonts, appendices, and PDF/A export.",
    primaryTopic: "Dissertation formatting checklist",
    summary:
      "Verify multi-chapter dissertations for structural consistency, accessibility metadata, embedded fonts, and graduate division filing requirements.",
    updatedAt: "2026-12-27",
    precedenceNote:
      "Doctoral submissions often undergo strict ETD editorial and accessibility reviews (e.g., UMich Rackham, Texas A&M, UCLA). Verify your graduate division's filing manual.",
    steps: [
      {
        heading: "Multi-chapter & appendix consistency",
        body: "Confirm every chapter starts on a new page, all Heading 1–3 levels match, and appendices follow the same margin and continuous Arabic page numbering rules.",
      },
      {
        heading: "Digital accessibility & PDF embedding",
        body: "Add descriptive Alt Text to all figures and charts, set the Document Title property in File → Info → Properties, and embed all fonts when exporting to PDF.",
      },
      {
        heading: "References, footnotes & equations",
        body: "Check that reference entries use consistent hanging indentation and single spacing, footnotes remain readable (at least 9–10 pt), and equations do not clip past margins.",
      },
    ],
    relatedSlugs: [
      "thesis-formatting-checklist",
      "dissertation-page-numbering",
      "thesis-margins",
    ],
  },
];

export function getResourceBySlug(slug: string): ResourceGuide | undefined {
  return RESOURCE_GUIDES.find((g) => g.slug === slug);
}
