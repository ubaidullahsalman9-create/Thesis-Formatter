import { z } from "zod";

export const PageSizePresetSchema = z.enum(["A4", "Letter", "custom"]);
export const OrientationSchema = z.enum(["portrait", "landscape"]);
export const AlignmentSchema = z.enum(["left", "center", "right", "justify"]);
export const PageNumberPositionSchema = z.enum([
  "footer-center",
  "footer-right",
  "header-center",
  "header-right",
]);

export const RuleCapabilitySchema = z.enum([
  "auto_correct",
  "check_only",
  "manual_review",
  "unsupported",
]);

export const MarginsRuleSchema = z.object({
  enabled: z.boolean().default(true),
  topInches: z.number().min(0.2).max(4).default(1),
  bottomInches: z.number().min(0.2).max(4).default(1),
  leftInches: z.number().min(0.2).max(4).default(1.25),
  rightInches: z.number().min(0.2).max(4).default(1),
  gutterInches: z.number().min(0).max(2).default(0),
  footerInches: z.number().min(0.2).max(2).default(0.5),
  titlePageTopMarginInches: z.number().min(0.5).max(4).optional(),
  chapterOpeningTopMarginInches: z.number().min(0.5).max(4).optional(),
  minMarginInches: z.number().min(0.2).max(4).optional(),
  maxMarginInches: z.number().min(0.2).max(4).optional(),
  maxLeftMarginInches: z.number().min(0.2).max(4).optional(),
});

export const PageSetupRuleSchema = z.object({
  enabled: z.boolean().default(true),
  size: PageSizePresetSchema.default("A4"),
  customWidthInches: z.number().min(3).max(20).optional(),
  customHeightInches: z.number().min(3).max(24).optional(),
  orientation: OrientationSchema.default("portrait"),
  margins: MarginsRuleSchema,
});

export const BodyTextRuleSchema = z.object({
  enabled: z.boolean().default(true),
  fontFamily: z.string().min(1).max(100).default("Times New Roman"),
  allowedFontFamilies: z.array(z.string()).optional(),
  allowAnyFontFamily: z.boolean().optional(),
  fontSizePt: z.number().min(6).max(36).default(12),
  minFontSizePt: z.number().min(6).max(36).optional(),
  maxFontSizePt: z.number().min(6).max(36).optional(),
  noMaxFontSize: z.boolean().optional(),
  colorHex: z
    .string()
    .regex(/^[0-9A-Fa-f]{6}$/)
    .default("000000"),
  alignment: AlignmentSchema.default("justify"),
  allowedAlignments: z.array(AlignmentSchema).optional(),
  lineSpacing: z.number().min(0.8).max(4).default(1.5),
  allowedLineSpacings: z.array(z.number()).optional(),
  minLineSpacing: z.number().min(0.8).max(4).optional(),
  maxLineSpacing: z.number().min(0.8).max(4).optional(),
  spaceBeforePt: z.number().min(0).max(72).default(0),
  spaceAfterPt: z.number().min(0).max(72).default(6),
  preserveParagraphSpacing: z.boolean().optional(),
  firstLineIndentInches: z.number().min(0).max(3).default(0),
  preserveFirstLineIndent: z.boolean().optional(),
});

export const HeadingStyleRuleSchema = z.object({
  enabled: z.boolean().default(true),
  fontFamily: z.string().min(1).max(100).default("Times New Roman"),
  fontSizePt: z.number().min(8).max(48).default(14),
  bold: z.boolean().default(true),
  italic: z.boolean().default(false),
  uppercase: z.boolean().default(false),
  colorHex: z
    .string()
    .regex(/^[0-9A-Fa-f]{6}$/)
    .default("000000"),
  alignment: AlignmentSchema.default("left"),
  spaceBeforePt: z.number().min(0).max(72).default(12),
  spaceAfterPt: z.number().min(0).max(72).default(6),
  keepNext: z.boolean().default(true),
  pageBreakBefore: z.boolean().default(false),
  preserveExistingStyle: z.boolean().optional(),
});

export const HeadingsRuleSchema = z.object({
  h1: HeadingStyleRuleSchema,
  h2: HeadingStyleRuleSchema,
  h3: HeadingStyleRuleSchema,
});

export const AbstractRuleSchema = z.object({
  enabled: z.boolean().default(false),
  fontFamily: z.string().min(1).max(100).default("Times New Roman"),
  fontSizePt: z.number().min(8).max(24).default(12),
  lineSpacing: z.number().min(0.8).max(4).default(1.5),
  alignment: AlignmentSchema.default("justify"),
});

export const ReferencesRuleSchema = z.object({
  enabled: z.boolean().default(true),
  hangingIndentInches: z.number().min(0).max(2).default(0.5),
  lineSpacing: z.number().min(0.8).max(4).default(1.15),
  spaceAfterPt: z.number().min(0).max(72).default(6),
});

export const CaptionsRuleSchema = z.object({
  enabled: z.boolean().default(false),
  fontFamily: z.string().min(1).max(100).default("Times New Roman"),
  fontSizePt: z.number().min(6).max(24).default(10),
  italic: z.boolean().default(true),
  alignment: AlignmentSchema.default("center"),
});

export const PageNumberingRuleSchema = z.object({
  enabled: z.boolean().default(false),
  position: PageNumberPositionSchema.default("footer-center"),
  allowedPositions: z.array(PageNumberPositionSchema).optional(),
  suppressOnFirstPage: z.boolean().default(true),
  excludeTitleAndCopyrightFromPrelimCount: z.boolean().optional(),
  continuousArabic: z.boolean().optional(),
  landscapeNoTopPageNumbers: z.boolean().optional(),
  preliminaryHeaderDistanceInches: z.number().min(0.2).max(2).optional(),
  headerDistanceInches: z.number().min(0.2).max(2).optional(),
  preliminaryFormat: z.enum(["lowerRoman", "decimal", "none"]).default("lowerRoman"),
  mainBodyFormat: z.enum(["decimal"]).default("decimal"),
});

export const PreliminaryPagesRuleSchema = z.object({
  requireTitlePage: z.boolean().default(false),
  requireCommitteePage: z.boolean().default(false),
  requireDefenseCommitteeOnTitlePage: z.boolean().optional(),
  requireCopyrightPage: z.boolean().default(false),
  requireDeclaration: z.boolean().default(false),
  requireCertificate: z.boolean().default(false),
  requireAcknowledgements: z.boolean().default(false),
  requireAbstract: z.boolean().default(false),
  requireTableOfContents: z.boolean().default(false),
  requireListOfFigures: z.boolean().default(false),
  requireListOfTables: z.boolean().default(false),
  prohibitListOfFiguresAndTables: z.boolean().optional(),
  recommendListOfFiguresAndTables: z.boolean().optional(),
  disallowAbstractImagesAndFootnotes: z.boolean().optional(),
  uiucHeadingHierarchy: z.boolean().optional(),
  requireVita: z.boolean().default(false),
  requireAppendicesSupport: z.boolean().default(false),
  preliminaryOrder: z.array(z.string()).optional(),
});

export const FormattingRuleSetSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().default(""),
  sourceType: z.enum(["preset", "manual", "pdf-extracted", "template-extracted"]),
  page: PageSetupRuleSchema,
  body: BodyTextRuleSchema,
  headings: HeadingsRuleSchema,
  abstract: AbstractRuleSchema.optional(),
  references: ReferencesRuleSchema,
  captions: CaptionsRuleSchema,
  pageNumbering: PageNumberingRuleSchema,
  preliminaryPages: PreliminaryPagesRuleSchema.optional(),
});

export type PageSizePreset = z.infer<typeof PageSizePresetSchema>;
export type Orientation = z.infer<typeof OrientationSchema>;
export type Alignment = z.infer<typeof AlignmentSchema>;
export type FormattingRuleSet = z.infer<typeof FormattingRuleSetSchema>;
export type HeadingStyleRule = z.infer<typeof HeadingStyleRuleSchema>;

export const UniversityRequirementItemSchema = z.object({
  label: z.string(),
  requirement: z.string(),
  support: RuleCapabilitySchema,
});

export const DegreeVariantSchema = z.object({
  label: z.string(),
  requireCommitteePage: z.boolean().optional(),
  requireDefenseCommitteeOnTitlePage: z.boolean().optional(),
  requireVita: z.boolean().optional(),
  titlePageDegreeWord: z.string().optional(),
  notes: z.array(z.string()).optional(),
});

export const UniversityPresetSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  universityName: z.string().min(1),
  abbreviation: z.string().optional(),
  aliases: z.array(z.string()).optional(),
  country: z.string().default("United States"),
  state: z.string().optional(),
  campus: z.string().optional(),
  graduateSchool: z.string().optional(),
  department: z.string().optional(),
  degreeProgram: z.string().optional(),
  degreeVariants: z
    .object({
      masters: DegreeVariantSchema.optional(),
      doctoral: DegreeVariantSchema.optional(),
    })
    .optional(),
  guidelineVersion: z.string().min(1),
  verifiedAt: z.string().optional(),
  officialSource: z.string().min(1),
  officialSourceUrl: z.string().optional(),
  officialTemplateUrl: z.string().optional(),
  requiresOfficialTemplate: z.boolean().default(false),
  isPublic: z.boolean().default(true),
  isDemonstrationPreset: z.boolean().default(false),
  citationStyle: z.string().default("APA / IEEE / Chicago (Department-dependent)"),
  notes: z.array(z.string()).default([]),
  ambiguousRequirements: z.array(z.string()).default([]),
  unsupportedRequirements: z.array(z.string()).default([]),
  requirementMatrix: z.array(UniversityRequirementItemSchema).default([]),
  rules: FormattingRuleSetSchema,
});

export interface UserTitlePageMetadata {
  studentName: string;
  thesisTitle: string;
  university: string;
  department: string;
  degree: string;
  supervisorOrCommittee: string;
  graduationDate: string;
}

export type UniversityPreset = z.infer<typeof UniversityPresetSchema>;
export type UniversityRequirementItem = z.infer<typeof UniversityRequirementItemSchema>;

export function createDefaultRuleSet(): FormattingRuleSet {
  return FormattingRuleSetSchema.parse({
    id: "generic-academic-default",
    name: "Standard Academic Thesis (Default)",
    description:
      "Balanced academic thesis formatting: A4, 1.25 in left / 1.0 in margins, Times New Roman 12 pt, 1.5 line spacing.",
    sourceType: "manual",
    page: {
      enabled: true,
      size: "A4",
      orientation: "portrait",
      margins: {
        enabled: true,
        topInches: 1.0,
        bottomInches: 1.0,
        leftInches: 1.25,
        rightInches: 1.0,
        gutterInches: 0,
      },
    },
    body: {
      enabled: true,
      fontFamily: "Times New Roman",
      fontSizePt: 12,
      colorHex: "000000",
      alignment: "justify",
      lineSpacing: 1.5,
      spaceBeforePt: 0,
      spaceAfterPt: 6,
      firstLineIndentInches: 0,
    },
    headings: {
      h1: {
        enabled: true,
        fontFamily: "Times New Roman",
        fontSizePt: 16,
        bold: true,
        italic: false,
        colorHex: "000000",
        alignment: "left",
        spaceBeforePt: 18,
        spaceAfterPt: 8,
        keepNext: true,
        pageBreakBefore: true,
      },
      h2: {
        enabled: true,
        fontFamily: "Times New Roman",
        fontSizePt: 14,
        bold: true,
        italic: false,
        colorHex: "000000",
        alignment: "left",
        spaceBeforePt: 14,
        spaceAfterPt: 6,
        keepNext: true,
        pageBreakBefore: false,
      },
      h3: {
        enabled: true,
        fontFamily: "Times New Roman",
        fontSizePt: 12,
        bold: true,
        italic: true,
        colorHex: "000000",
        alignment: "left",
        spaceBeforePt: 10,
        spaceAfterPt: 4,
        keepNext: true,
        pageBreakBefore: false,
      },
    },
    abstract: {
      enabled: false,
      fontFamily: "Times New Roman",
      fontSizePt: 12,
      lineSpacing: 1.5,
      alignment: "justify",
    },
    references: {
      enabled: true,
      hangingIndentInches: 0.5,
      lineSpacing: 1.15,
      spaceAfterPt: 6,
    },
    captions: {
      enabled: false,
      fontFamily: "Times New Roman",
      fontSizePt: 10,
      italic: true,
      alignment: "center",
    },
    pageNumbering: {
      enabled: false,
      position: "footer-center",
      suppressOnFirstPage: true,
      preliminaryFormat: "lowerRoman",
      mainBodyFormat: "decimal",
    },
  });
}

export const PAGE_DIMENSIONS_INCHES: Record<"A4" | "Letter", { width: number; height: number }> = {
  A4: { width: 8.27, height: 11.69 },
  Letter: { width: 8.5, height: 11.0 },
};
