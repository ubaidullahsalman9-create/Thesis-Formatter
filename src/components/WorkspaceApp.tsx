"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  Info,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import {
  createDefaultRuleSet,
  type Alignment,
  type FormattingRuleSet,
  type Orientation,
  type PageSizePreset,
  type UserTitlePageMetadata,
} from "@/engine/schema";
import { UNIVERSITY_PRESETS, searchUniversityPresets } from "@/engine/presets";
import type { DocxPackageStats } from "@/engine/docx-package";
import type { DocumentAnalysisReport, FormattingIssue } from "@/engine/analyzer";
import type { FormattingExecutionResult } from "@/engine/formatter";
import type { DocumentPreviewData } from "@/engine/preview";
import type { PdfGuidelineExtractionResult } from "@/engine/pdf-guidelines";
import type { ParagraphRole } from "@/engine/structure-detector";
import { extractRulesFromDocxTemplate } from "@/engine/template-inspector";
import { initPortableXmlAdapter } from "@/engine/xml-node-adapter";
import { extractPdfGuidelinesInBrowser } from "@/lib/pdf-browser";
import { DocxWorkerClient } from "@/lib/docx-worker-client";
import { generateSampleThesisDocx } from "@/lib/sample-docx";
import { DEFAULT_MAX_FILE_SIZE_BYTES } from "@/engine/security";

type RequirementMode = "preset" | "pdf" | "template" | "manual";
type WorkspaceTab = "issues" | "preview" | "settings";
type IssueFilter =
  | "all"
  | "needs_correction"
  | "requires_manual_review"
  | "passed"
  | "unsupported";

export function WorkspaceApp({
  initialMode = "formatter",
}: {
  initialMode?: "formatter" | "checker";
}) {
  const [mode, setMode] = useState<"formatter" | "checker">(initialMode);
  const workerRef = useRef<DocxWorkerClient | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const templateInputRef = useRef<HTMLInputElement | null>(null);

  // Document state
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [docStats, setDocStats] = useState<DocxPackageStats | null>(null);
  const [docWarnings, setDocWarnings] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Requirements state
  const [reqMode, setReqMode] = useState<RequirementMode>("preset");
  const [presetQuery, setPresetQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    UNIVERSITY_PRESETS[0].id
  );
  const [degreeVariant, setDegreeVariant] = useState<"masters" | "doctoral">("masters");
  const [rules, setRules] = useState<FormattingRuleSet>(() =>
    structuredClone(UNIVERSITY_PRESETS[0].rules)
  );
  const [manualOverrides, setManualOverrides] = useState<Record<number, ParagraphRole>>(
    {}
  );
  const [userTitleMeta, setUserTitleMeta] = useState<Partial<UserTitlePageMetadata>>(
    {}
  );
  const [pdfResult, setPdfResult] = useState<PdfGuidelineExtractionResult | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [templateNotes, setTemplateNotes] = useState<string[]>([]);
  const [templateError, setTemplateError] = useState<string | null>(null);

  // UI & processing state
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("issues");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showStructureLabels, setShowStructureLabels] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressStage, setProgressStage] = useState("");
  const [analysisReport, setAnalysisReport] = useState<DocumentAnalysisReport | null>(
    null
  );
  const [issueFilter, setIssueFilter] = useState<IssueFilter>("all");
  const [selectedRuleKeys, setSelectedRuleKeys] = useState<Set<string>>(
    () =>
      new Set([
        "page.size",
        "page.margins",
        "body.fontFamily",
        "body.fontSizePt",
        "body.lineSpacing",
        "body.spacing",
        "body.alignment",
        "body.firstLineIndentInches",
        "headings.h1",
        "headings.h2",
        "headings.h3",
        "headings.uiucHierarchy",
        "references.hangingIndentInches",
        "captions",
        "pageNumbering",
        "titlePage",
      ])
  );

  // Output state
  const [executionResult, setExecutionResult] =
    useState<FormattingExecutionResult | null>(null);
  const [postReport, setPostReport] = useState<DocumentAnalysisReport | null>(null);
  const [previewData, setPreviewData] = useState<DocumentPreviewData | null>(null);
  const [previewMode, setPreviewMode] = useState<"after" | "before">("after");
  const [outputBytes, setOutputBytes] = useState<Uint8Array | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const applyDegreeVariantToRules = (
    baseRules: FormattingRuleSet,
    preset: (typeof UNIVERSITY_PRESETS)[number] | undefined,
    variantKey: "masters" | "doctoral"
  ): FormattingRuleSet => {
    const cloned = structuredClone(baseRules);
    const variant = preset?.degreeVariants?.[variantKey];
    if (variant && cloned.preliminaryPages) {
      if (variant.requireCommitteePage !== undefined) {
        cloned.preliminaryPages.requireCommitteePage = variant.requireCommitteePage;
      }
      if (variant.requireDefenseCommitteeOnTitlePage !== undefined) {
        cloned.preliminaryPages.requireDefenseCommitteeOnTitlePage =
          variant.requireDefenseCommitteeOnTitlePage;
      }
      if (variant.requireVita !== undefined) {
        cloned.preliminaryPages.requireVita = variant.requireVita;
      }
      cloned.name = `${preset?.abbreviation || preset?.universityName} — ${variant.label}`;
    }
    return cloned;
  };

  useEffect(() => {
    initPortableXmlAdapter();
    workerRef.current = new DocxWorkerClient();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const presetParam = params.get("preset");
      const degreeParam = params.get("degree");
      const initialDegree: "masters" | "doctoral" =
        degreeParam === "doctoral" || degreeParam === "phd" ? "doctoral" : "masters";
      setDegreeVariant(initialDegree);
      if (presetParam) {
        const found = UNIVERSITY_PRESETS.find((p) => p.id === presetParam);
        if (found) {
          setReqMode("preset");
          setSelectedPresetId(found.id);
          setRules(applyDegreeVariantToRules(found.rules, found, initialDegree));
        }
      }
    }
    return () => {
      workerRef.current?.dispose();
    };
  }, []);

  const activePreset = useMemo(
    () =>
      reqMode === "preset"
        ? UNIVERSITY_PRESETS.find((p) => p.id === selectedPresetId)
        : undefined,
    [reqMode, selectedPresetId]
  );

  const filteredPresets = useMemo(
    () => searchUniversityPresets(presetQuery, countryFilter),
    [presetQuery, countryFilter]
  );

  const runAnalysis = async (
    name: string,
    bytes: Uint8Array,
    activeRules: FormattingRuleSet,
    overrides: Record<number, ParagraphRole> = manualOverrides,
    presetObj = activePreset
  ) => {
    if (!workerRef.current) return;
    setIsProcessing(true);
    setUploadError(null);
    setProgressPercent(10);
    setProgressStage("Reading document...");
    try {
      const res = await workerRef.current.analyzeAndPreview(
        name,
        bytes,
        activeRules,
        (pct, stage) => {
          setProgressPercent(pct);
          setProgressStage(
            pct < 40
              ? "Reading document..."
              : pct < 80
              ? "Checking formatting rules..."
              : "Preparing document preview..."
          );
          void stage;
        },
        { preset: presetObj, manualOverrides: overrides, userTitleMeta }
      );
      setDocStats(res.stats);
      setDocWarnings(res.warnings);
      setAnalysisReport(res.report);
      setPreviewData(res.preview);
      setExecutionResult(null);
      setOutputBytes(null);
      setPostReport(null);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "We could not read this Word file. Please make sure it is a valid .docx document."
      );
      setFileName(null);
      setFileBytes(null);
      setDocStats(null);
      setAnalysisReport(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDocxFile = async (file: File) => {
    if (file.size > DEFAULT_MAX_FILE_SIZE_BYTES) {
      setUploadError(
        `This file (${(file.size / (1024 * 1024)).toFixed(
          1
        )} MB) is larger than the 50 MB limit.`
      );
      return;
    }
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    setFileName(file.name);
    setFileBytes(bytes);
    await runAnalysis(file.name, bytes, rules);
  };

  const handleLoadSample = async () => {
    const sample = await generateSampleThesisDocx();
    setFileName(sample.fileName);
    setFileBytes(sample.bytes);
    await runAnalysis(sample.fileName, sample.bytes, rules);
  };

  const handleReset = () => {
    workerRef.current?.cancel();
    setFileName(null);
    setFileBytes(null);
    setDocStats(null);
    setDocWarnings([]);
    setUploadError(null);
    setAnalysisReport(null);
    setExecutionResult(null);
    setPostReport(null);
    setPreviewData(null);
    setOutputBytes(null);
    setActiveTab("issues");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePresetChange = async (presetId: string) => {
    setSelectedPresetId(presetId);
    const found = UNIVERSITY_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    const cloned = structuredClone(found.rules);
    setRules(cloned);
    if (fileName && fileBytes) {
      await runAnalysis(fileName, fileBytes, cloned, manualOverrides, found);
    }
  };

  const handlePdfUpload = async (file: File) => {
    setPdfLoading(true);
    setPdfError(null);
    try {
      const result = await extractPdfGuidelinesInBrowser(file);
      setPdfResult(result);
      setRules(result.ruleSet);
      if (fileName && fileBytes) {
        await runAnalysis(fileName, fileBytes, result.ruleSet);
      }
    } catch (err) {
      setPdfError(
        err instanceof Error ? err.message : "Could not read this PDF guideline file."
      );
    } finally {
      setPdfLoading(false);
    }
  };

  const handleTemplateUpload = async (file: File) => {
    setTemplateError(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const res = await extractRulesFromDocxTemplate(file.name, bytes);
      setTemplateNotes(res.detectedNotes);
      setRules(res.ruleSet);
      if (fileName && fileBytes) {
        await runAnalysis(fileName, fileBytes, res.ruleSet);
      }
    } catch (err) {
      setTemplateError(
        err instanceof Error ? err.message : "Could not inspect this Word template."
      );
    }
  };

  const handleApplyFormatting = async () => {
    if (!workerRef.current || !fileName || !fileBytes) return;
    setIsProcessing(true);
    setUploadError(null);
    setProgressPercent(15);
    setProgressStage("Applying formatting rules...");
    try {
      const res = await workerRef.current.formatDocx(
        fileName,
        fileBytes,
        rules,
        Array.from(selectedRuleKeys),
        (pct) => {
          setProgressPercent(pct);
          setProgressStage(
            pct < 60 ? "Formatting your document..." : "Preparing download..."
          );
        },
        { preset: activePreset, manualOverrides, userTitleMeta }
      );
      setExecutionResult(res.execution);
      setPostReport(res.postReport);
      setPreviewData(res.preview);
      setOutputBytes(res.outputBytes);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Unable to format this document."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadOutput = () => {
    if (!outputBytes || !fileName) return;
    const blob = new Blob([outputBytes.buffer as ArrayBuffer], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const baseName = fileName.replace(/\.docx$/i, "");
    a.href = url;
    a.download = `${baseName}-formatted.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const toggleRuleKey = (key: string) => {
    setSelectedRuleKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const activeReport = postReport || analysisReport;

  const groupedIssues = useMemo(() => {
    if (!activeReport) {
      return {
        fixable: [] as FormattingIssue[],
        manual: [] as FormattingIssue[],
        unsupported: [] as FormattingIssue[],
        passed: [] as FormattingIssue[],
      };
    }
    return {
      fixable: activeReport.issues.filter((i) => i.status === "needs_correction"),
      manual: activeReport.issues.filter((i) => i.status === "requires_manual_review"),
      unsupported: activeReport.issues.filter((i) => i.status === "unsupported"),
      passed: activeReport.issues.filter((i) => i.status === "passed"),
    };
  }, [activeReport]);

  const allFixableSelected = useMemo(() => {
    if (groupedIssues.fixable.length === 0) return false;
    return groupedIssues.fixable.every((i) => selectedRuleKeys.has(i.ruleKey));
  }, [groupedIssues.fixable, selectedRuleKeys]);

  const toggleAllFixable = () => {
    setSelectedRuleKeys((prev) => {
      const next = new Set(prev);
      if (allFixableSelected) {
        for (const i of groupedIssues.fixable) next.delete(i.ruleKey);
      } else {
        for (const i of groupedIssues.fixable) next.add(i.ruleKey);
      }
      return next;
    });
  };

  const settingsPanel = (
    <div className="space-y-5">
      {/* Requirement Source */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
          Formatting requirements
        </h2>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <ModeButton
            active={reqMode === "preset"}
            onClick={() => setReqMode("preset")}
            label="University preset"
          />
          <ModeButton
            active={reqMode === "pdf"}
            onClick={() => setReqMode("pdf")}
            label="Guideline PDF"
          />
          <ModeButton
            active={reqMode === "template"}
            onClick={() => setReqMode("template")}
            label="Word template"
          />
          <ModeButton
            active={reqMode === "manual"}
            onClick={() => {
              setReqMode("manual");
              setRules(createDefaultRuleSet());
            }}
            label="Custom rules"
          />
        </div>

        {reqMode === "preset" && (
          <div className="mt-3 space-y-2.5">
            <div className="grid grid-cols-3 gap-1.5">
              <div className="relative col-span-2">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#94a3b8]" />
                <input
                  type="text"
                  value={presetQuery}
                  onChange={(e) => setPresetQuery(e.target.value)}
                  placeholder="Search university..."
                  className="w-full rounded-md border border-[#cbd5e1] bg-white py-1.5 pl-8 pr-2.5 text-xs text-[#0f172a] placeholder:text-[#94a3b8]"
                />
              </div>
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                aria-label="Filter universities by region"
                className="rounded-md border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#0f172a]"
              >
                <option value="all">All</option>
                <option value="United States">US</option>
                <option value="International">General</option>
              </select>
            </div>

            <select
              value={selectedPresetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              aria-label="Select university preset"
              className="w-full rounded-md border border-[#cbd5e1] bg-white px-2.5 py-2 text-xs font-medium text-[#0f172a]"
            >
              {filteredPresets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.universityName}
                  {p.degreeProgram ? ` — ${p.degreeProgram}` : ""}
                </option>
              ))}
            </select>

            {activePreset && (
              <div className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] p-3 text-xs space-y-2">
                <p className="font-medium text-[#0f172a]">
                  {activePreset.graduateSchool || activePreset.degreeProgram}
                </p>
                {activePreset.degreeVariants && (
                  <div className="space-y-1">
                    <span className="block text-[11px] font-medium text-[#64748b]">
                      Document type
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(["masters", "doctoral"] as const).map((key) => {
                        const v = activePreset.degreeVariants?.[key];
                        if (!v) return null;
                        const active = degreeVariant === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              setDegreeVariant(key);
                              const nextRules = applyDegreeVariantToRules(
                                activePreset.rules,
                                activePreset,
                                key
                              );
                              setRules(nextRules);
                              if (fileName && fileBytes) {
                                runAnalysis(fileName, fileBytes, nextRules, manualOverrides, activePreset);
                              }
                            }}
                            className={`rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                              active
                                ? "border-[#4338ca] bg-[#eef2ff] text-[#4338ca]"
                                : "border-[#cbd5e1] bg-white text-[#334155] hover:bg-[#f1f5f9]"
                            }`}
                          >
                            {v.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-3 text-[#334155]">
                  {activePreset.officialSourceUrl && (
                    <a
                      href={activePreset.officialSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#4338ca] hover:underline"
                    >
                      Guidelines <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {activePreset.officialTemplateUrl && (
                    <a
                      href={activePreset.officialTemplateUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#4338ca] hover:underline"
                    >
                      Official templates <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {reqMode === "pdf" && (
          <div className="mt-3 space-y-2.5">
            <p className="text-xs text-[#334155]">
              Upload a text-based guideline PDF to detect margins, fonts, and spacing.
            </p>
            <input
              ref={pdfInputRef}
              type="file"
              accept=".pdf"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handlePdfUpload(f);
              }}
              className="block w-full text-xs text-[#334155] file:mr-2.5 file:rounded-md file:border file:border-[#cbd5e1] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#0f172a]"
            />
            {pdfLoading && (
              <p className="flex items-center gap-1.5 text-xs text-[#4338ca]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Reading PDF guidelines...
              </p>
            )}
            {pdfError && <p className="text-xs text-red-700">{pdfError}</p>}
            {pdfResult && (
              <div className="space-y-1.5 rounded-md border border-[#e2e8f0] bg-[#f8fafc] p-2.5 text-xs">
                <p className="font-medium text-[#0f172a]">
                  Found {pdfResult.detectedRules.length} rule(s) ({pdfResult.pageCount}{" "}
                  pages)
                </p>
                {pdfResult.warnings.map((w, i) => (
                  <p key={i} className="text-amber-800">
                    • {w}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {reqMode === "template" && (
          <div className="mt-3 space-y-2.5">
            <p className="text-xs text-[#334155]">
              Upload a university Word (.docx) template to match its page setup and body
              styles.
            </p>
            <input
              ref={templateInputRef}
              type="file"
              accept=".docx"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleTemplateUpload(f);
              }}
              className="block w-full text-xs text-[#334155] file:mr-2.5 file:rounded-md file:border file:border-[#cbd5e1] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#0f172a]"
            />
            {templateError && <p className="text-xs text-red-700">{templateError}</p>}
            {templateNotes.length > 0 && (
              <ul className="space-y-1 rounded-md border border-[#e2e8f0] bg-[#f8fafc] p-2.5 text-xs text-[#334155]">
                {templateNotes.map((n, i) => (
                  <li key={i}>• {n}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Essential Formatting Controls */}
      <div className="border-t border-[#e2e8f0] pt-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
          Layout &amp; Typography
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-[#334155]">
            Paper size
            <select
              value={rules.page.size}
              onChange={(e) =>
                setRules({
                  ...rules,
                  page: { ...rules.page, size: e.target.value as PageSizePreset },
                })
              }
              className="mt-1 w-full rounded-md border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#0f172a]"
            >
              <option value="Letter">US Letter</option>
              <option value="A4">A4</option>
            </select>
          </label>
          <label className="text-xs text-[#334155]">
            Orientation
            <select
              value={rules.page.orientation}
              onChange={(e) =>
                setRules({
                  ...rules,
                  page: {
                    ...rules.page,
                    orientation: e.target.value as Orientation,
                  },
                })
              }
              className="mt-1 w-full rounded-md border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#0f172a]"
            >
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-[#334155]">
            Body font
            <input
              type="text"
              value={rules.body.fontFamily}
              onChange={(e) =>
                setRules({
                  ...rules,
                  body: { ...rules.body, fontFamily: e.target.value },
                })
              }
              className="mt-1 w-full rounded-md border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#0f172a]"
            />
          </label>
          <label className="text-xs text-[#334155]">
            Size (pt)
            <input
              type="number"
              step="0.5"
              min="8"
              max="24"
              value={rules.body.fontSizePt}
              onChange={(e) =>
                setRules({
                  ...rules,
                  body: {
                    ...rules.body,
                    fontSizePt: parseFloat(e.target.value) || 12,
                  },
                })
              }
              className="mt-1 w-full rounded-md border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#0f172a]"
            />
          </label>
          <label className="text-xs text-[#334155]">
            Line spacing
            <select
              value={rules.body.lineSpacing}
              onChange={(e) =>
                setRules({
                  ...rules,
                  body: {
                    ...rules.body,
                    lineSpacing: parseFloat(e.target.value),
                  },
                })
              }
              className="mt-1 w-full rounded-md border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#0f172a]"
            >
              <option value={1.0}>Single (1.0)</option>
              <option value={1.15}>1.15</option>
              <option value={1.5}>1.5</option>
              <option value={2.0}>Double (2.0)</option>
            </select>
          </label>
          <label className="text-xs text-[#334155]">
            Alignment
            <select
              value={rules.body.alignment}
              onChange={(e) =>
                setRules({
                  ...rules,
                  body: {
                    ...rules.body,
                    alignment: e.target.value as Alignment,
                  },
                })
              }
              className="mt-1 w-full rounded-md border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#0f172a]"
            >
              <option value="left">Left</option>
              <option value="justify">Justify</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
        </div>
      </div>

      {/* Expandable Advanced Settings */}
      <details className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] p-3 text-xs">
        <summary className="flex cursor-pointer items-center justify-between font-semibold text-[#0f172a]">
          <span>Advanced settings</span>
          <ChevronDown className="h-3.5 w-3.5 text-[#64748b]" />
        </summary>

        <div className="mt-3 space-y-4 border-t border-[#e2e8f0] pt-3">
          {/* Margins */}
          <div>
            <p className="mb-1.5 font-medium text-[#0f172a]">Margins (inches)</p>
            <div className="grid grid-cols-5 gap-1.5">
              {(
                [
                  ["Top", "topInches"],
                  ["Bottom", "bottomInches"],
                  ["Left", "leftInches"],
                  ["Right", "rightInches"],
                  ["Gutter", "gutterInches"],
                ] as const
              ).map(([label, key]) => (
                <label key={key} className="text-[11px] text-[#334155]">
                  {label}
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="3.5"
                    value={rules.page.margins[key]}
                    onChange={(e) =>
                      setRules({
                        ...rules,
                        page: {
                          ...rules.page,
                          margins: {
                            ...rules.page.margins,
                            [key]: parseFloat(e.target.value) || 0,
                          },
                        },
                      })
                    }
                    className="mt-0.5 w-full rounded border border-[#cbd5e1] bg-white px-1.5 py-1 text-xs text-[#0f172a]"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Paragraph spacing & indent */}
          <div className="grid grid-cols-3 gap-2">
            <label className="text-[11px] text-[#334155]">
              Before (pt)
              <input
                type="number"
                min="0"
                max="36"
                value={rules.body.spaceBeforePt}
                onChange={(e) =>
                  setRules({
                    ...rules,
                    body: {
                      ...rules.body,
                      spaceBeforePt: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="mt-0.5 w-full rounded border border-[#cbd5e1] bg-white px-2 py-1 text-xs text-[#0f172a]"
              />
            </label>
            <label className="text-[11px] text-[#334155]">
              After (pt)
              <input
                type="number"
                min="0"
                max="36"
                value={rules.body.spaceAfterPt}
                onChange={(e) =>
                  setRules({
                    ...rules,
                    body: {
                      ...rules.body,
                      spaceAfterPt: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="mt-0.5 w-full rounded border border-[#cbd5e1] bg-white px-2 py-1 text-xs text-[#0f172a]"
              />
            </label>
            <label className="text-[11px] text-[#334155]">
              Indent (in)
              <input
                type="number"
                step="0.1"
                min="0"
                max="2"
                value={rules.body.firstLineIndentInches}
                onChange={(e) =>
                  setRules({
                    ...rules,
                    body: {
                      ...rules.body,
                      firstLineIndentInches: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="mt-0.5 w-full rounded border border-[#cbd5e1] bg-white px-2 py-1 text-xs text-[#0f172a]"
              />
            </label>
          </div>

          {/* Headings & References */}
          <div>
            <p className="mb-1.5 font-medium text-[#0f172a]">Heading sizes (pt)</p>
            <div className="grid grid-cols-3 gap-2">
              {(["h1", "h2", "h3"] as const).map((hKey) => (
                <label key={hKey} className="text-[11px] text-[#334155]">
                  {hKey.toUpperCase()}
                  <input
                    type="number"
                    min="10"
                    max="36"
                    value={rules.headings[hKey].fontSizePt}
                    onChange={(e) =>
                      setRules({
                        ...rules,
                        headings: {
                          ...rules.headings,
                          [hKey]: {
                            ...rules.headings[hKey],
                            fontSizePt: parseFloat(e.target.value) || 14,
                          },
                        },
                      })
                    }
                    className="mt-0.5 w-full rounded border border-[#cbd5e1] bg-white px-2 py-1 text-xs text-[#0f172a]"
                  />
                </label>
              ))}
            </div>
            <label className="mt-2.5 flex items-center justify-between text-[#334155]">
              <span>Format reference hanging indents ({rules.references.hangingIndentInches}&quot;)</span>
              <input
                type="checkbox"
                checked={rules.references.enabled}
                onChange={(e) =>
                  setRules({
                    ...rules,
                    references: { ...rules.references, enabled: e.target.checked },
                  })
                }
              />
            </label>
          </div>

          {/* Title Page Metadata */}
          <div className="border-t border-[#e2e8f0] pt-3">
            <p className="font-medium text-[#0f172a]">Title page details (optional)</p>
            <p className="mt-0.5 text-[11px] text-[#64748b]">
              Fill in missing fields to add a formatted title block. Blank fields are left
              out.
            </p>
            <div className="mt-2 grid gap-2">
              {(
                [
                  ["Thesis or dissertation title", "thesisTitle"],
                  ["Student full name", "studentName"],
                  ["University name", "university"],
                  ["Department or school", "department"],
                  ["Degree (e.g., Ph.D.)", "degree"],
                  ["Committee or supervisor", "supervisorOrCommittee"],
                  ["Graduation date", "graduationDate"],
                ] as const
              ).map(([label, key]) => (
                <input
                  key={key}
                  type="text"
                  placeholder={label}
                  value={userTitleMeta[key] || ""}
                  onChange={(e) =>
                    setUserTitleMeta({ ...userTitleMeta, [key]: e.target.value })
                  }
                  className="w-full rounded border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#0f172a] placeholder:text-[#94a3b8]"
                />
              ))}
            </div>
          </div>

          {/* Manual Section Overrides */}
          {activeReport && activeReport.sectionHeadings.length > 0 && (
            <div className="border-t border-[#e2e8f0] pt-3">
              <p className="font-medium text-[#0f172a]">
                Section roles ({activeReport.sectionHeadings.length})
              </p>
              <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                {activeReport.sectionHeadings.map((sh) => (
                  <div
                    key={sh.index}
                    className="flex items-center justify-between gap-2 rounded border border-[#e2e8f0] bg-white px-2 py-1"
                  >
                    <span className="truncate text-[11px] text-[#0f172a]">
                      {sh.text}
                    </span>
                    <select
                      value={manualOverrides[sh.index] || sh.role}
                      onChange={async (e) => {
                        const nextRole = e.target.value as ParagraphRole;
                        const nextOverrides = {
                          ...manualOverrides,
                          [sh.index]: nextRole,
                        };
                        setManualOverrides(nextOverrides);
                        if (fileName && fileBytes) {
                          await runAnalysis(
                            fileName,
                            fileBytes,
                            rules,
                            nextOverrides,
                            activePreset
                          );
                        }
                      }}
                      className="rounded border border-[#cbd5e1] px-1.5 py-0.5 text-[11px]"
                    >
                      <option value="heading1">Heading 1</option>
                      <option value="heading2">Heading 2</option>
                      <option value="title">Title</option>
                      <option value="abstract">Abstract</option>
                      <option value="preliminary">Preliminary</option>
                      <option value="reference">Reference</option>
                      <option value="appendix">Appendix</option>
                      <option value="body">Body</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </details>

      {fileName && fileBytes && (
        <button
          type="button"
          onClick={() => runAnalysis(fileName, fileBytes, rules)}
          disabled={isProcessing}
          className="w-full rounded-md border border-[#4338ca] bg-white px-3 py-2 text-xs font-medium text-[#4338ca] hover:bg-[#f8fafc] disabled:opacity-50"
        >
          Check again
        </button>
      )}
    </div>
  );

  // INITIAL UPLOAD STATE (Clean, focused, progressive disclosure)
  if (!fileName && !isProcessing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="text-center">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[#0f172a] sm:text-4xl">
            {mode === "checker"
              ? "Check your thesis formatting"
              : "Format your thesis or dissertation"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#334155]">
            Add your Microsoft Word (.docx) manuscript to inspect margins, fonts,
            spacing, headings, and page numbering. Everything runs privately on your
            device.
          </p>
        </div>

        {uploadError && (
          <div className="mt-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="font-medium">Unable to open document</p>
              <p className="mt-0.5 text-xs text-red-800">{uploadError}</p>
            </div>
          </div>
        )}

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const f = e.dataTransfer.files?.[0];
            if (f) handleDocxFile(f);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-8 cursor-pointer rounded-xl border-2 border-dashed bg-white p-10 text-center transition-colors sm:p-14 ${
            dragActive
              ? "border-[#4338ca] bg-[#f1f5f9]"
              : "border-[#cbd5e1] hover:border-[#4338ca]"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".docx"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleDocxFile(f);
            }}
          />
          <FileUp className="mx-auto h-9 w-9 text-[#4338ca]" />
          <p className="mt-4 text-base font-semibold text-[#0f172a]">
            Drop your Word (.docx) file here
          </p>
          <p className="mt-1 text-xs text-[#64748b]">
            Supports .docx files up to 50 MB · Your original file is never modified
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#4338ca] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#3730a3] transition-colors"
          >
            Choose Word File
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748b]">
          <span>Don&apos;t have your file handy?</span>
          <button
            type="button"
            onClick={handleLoadSample}
            className="font-medium text-[#4338ca] hover:underline"
          >
            Try with a sample thesis →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6">
      {/* Top Document Bar */}
      <div className="mb-5 flex flex-col justify-between gap-4 rounded-lg border border-[#e2e8f0] bg-white px-5 py-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <FileText className="h-4.5 w-4.5 shrink-0 text-[#4338ca]" />
            <h1 className="truncate text-base font-semibold text-[#0f172a]">
              {fileName}
            </h1>
            {docStats && (
              <span className="inline-flex items-center gap-1 rounded bg-[#f1f5f9] px-2 py-0.5 text-xs font-medium text-[#0f172a]">
                <Check className="h-3 w-3 text-[#4338ca]" />
                Document ready
              </span>
            )}
          </div>
          {docStats && (
            <p className="mt-1 text-xs text-[#64748b]">
              {docStats.wordCount.toLocaleString()} words · {docStats.sectionCount}{" "}
              section{docStats.sectionCount === 1 ? "" : "s"} · {docStats.tableCount}{" "}
              table{docStats.tableCount === 1 ? "" : "s"} · {docStats.imageCount} image
              {docStats.imageCount === 1 ? "" : "s"}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="hidden items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-3 py-2 text-xs font-medium text-[#0f172a] hover:bg-[#f9fafb] lg:inline-flex"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {sidebarOpen ? "Hide settings" : "Show settings"}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-3 py-2 text-xs font-medium text-[#334155] hover:text-[#0f172a]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Start over
          </button>

          {mode === "checker" ? (
            <button
              type="button"
              onClick={() => {
                setMode("formatter");
                setActiveTab("issues");
              }}
              disabled={isProcessing || !activeReport}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#4338ca] px-4 py-2 text-xs font-medium text-white hover:bg-[#3730a3] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Fix my formatting issues
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleApplyFormatting}
                disabled={isProcessing || !activeReport}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#4338ca] px-4 py-2 text-xs font-medium text-white hover:bg-[#3730a3] disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Apply formatting
              </button>

              {outputBytes && (
                <button
                  type="button"
                  onClick={handleDownloadOutput}
                  className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Word file
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Processing Progress */}
      {isProcessing && (
        <div className="mb-5 rounded-lg border border-[#e2e8f0] bg-white p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Loader2 className="h-4 w-4 animate-spin text-[#4338ca]" />
              <span className="text-sm font-medium text-[#0f172a]">{progressStage}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[#64748b]">
                {progressPercent}%
              </span>
              <button
                type="button"
                onClick={() => workerRef.current?.cancel()}
                className="rounded border border-[#cbd5e1] px-2.5 py-1 text-xs font-medium text-[#334155] hover:text-[#0f172a]"
              >
                Cancel
              </button>
            </div>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#f1f5f9]">
            <div
              className="h-full bg-[#4338ca] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {uploadError && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <p className="font-medium">Could not process document</p>
            <p className="mt-0.5 text-xs text-red-800">{uploadError}</p>
          </div>
        </div>
      )}

      {docWarnings.length > 0 && (
        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-1">
          {docWarnings.map((w, i) => (
            <p key={i}>• {w}</p>
          ))}
        </div>
      )}

      {/* Main Split Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {sidebarOpen && (
          <aside className="hidden rounded-lg border border-[#e2e8f0] bg-white p-5 lg:col-span-4 lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto self-start">
            {settingsPanel}
          </aside>
        )}

        <div className={sidebarOpen ? "lg:col-span-8" : "lg:col-span-12"}>
          {/* Navigation Tabs */}
          <div className="mb-4 flex items-center justify-between border-b border-[#e2e8f0]">
            <div className="flex gap-6 text-sm font-medium">
              <button
                type="button"
                onClick={() => setActiveTab("issues")}
                className={`border-b-2 pb-2.5 transition-colors ${
                  activeTab === "issues"
                    ? "border-[#4338ca] text-[#4338ca]"
                    : "border-transparent text-[#64748b] hover:text-[#0f172a]"
                }`}
              >
                Formatting report
                {activeReport && activeReport.summary.needsCorrectionCount > 0 && (
                  <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                    {activeReport.summary.needsCorrectionCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`border-b-2 pb-2.5 transition-colors ${
                  activeTab === "preview"
                    ? "border-[#4338ca] text-[#4338ca]"
                    : "border-transparent text-[#64748b] hover:text-[#0f172a]"
                }`}
              >
                Document preview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`border-b-2 pb-2.5 transition-colors lg:hidden ${
                  activeTab === "settings"
                    ? "border-[#4338ca] text-[#4338ca]"
                    : "border-transparent text-[#64748b] hover:text-[#0f172a]"
                }`}
              >
                Settings
              </button>
            </div>
          </div>

          {/* Mobile Settings Tab */}
          {activeTab === "settings" && (
            <div className="rounded-lg border border-[#e2e8f0] bg-white p-5 lg:hidden">
              {settingsPanel}
            </div>
          )}

          {/* ISSUES TAB */}
          {activeTab === "issues" && activeReport && (
            <div className="space-y-5">
              {/* Checker-to-Formatter Transition CTA */}
              {mode === "checker" && groupedIssues.fixable.length > 0 && !executionResult && (
                <div className="rounded-lg border border-[#4338ca]/25 bg-[#eef2ff] p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-[#0f172a]">
                        {groupedIssues.fixable.length} fixable formatting{" "}
                        {groupedIssues.fixable.length === 1 ? "issue" : "issues"} detected
                      </p>
                      <p className="mt-0.5 text-xs text-[#334155]">
                        Switch to the formatter with your current document, university
                        preset, and settings intact—no re-upload required.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMode("formatter");
                        setActiveTab("issues");
                      }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#4338ca] px-4 py-2 text-xs font-medium text-white hover:bg-[#3730a3]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Fix my formatting issues
                    </button>
                  </div>
                </div>
              )}

              {/* Applied Summary Banner */}
              {executionResult && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="font-semibold text-emerald-950">
                        Formatting applied ({executionResult.appliedCorrections.length}{" "}
                        updates)
                      </p>
                      <p className="mt-0.5 text-emerald-800">
                        Your formatted Word file is ready to download. Your original file
                        was not changed.
                      </p>
                    </div>
                    {outputBytes && (
                      <button
                        type="button"
                        onClick={handleDownloadOutput}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download formatted file
                      </button>
                    )}
                  </div>

                  {executionResult.warnings.length > 0 && (
                    <div className="mt-3 rounded border border-amber-200 bg-amber-50 p-3 text-amber-950 space-y-1">
                      <p className="font-semibold">Before you submit in Word:</p>
                      {executionResult.warnings.map((w, idx) => (
                        <p key={idx}>• {w}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Summary Counts */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <SummaryMetric
                  label="Fixable issues"
                  value={activeReport.summary.needsCorrectionCount}
                  tone={
                    activeReport.summary.needsCorrectionCount > 0 ? "amber" : "neutral"
                  }
                />
                <SummaryMetric
                  label="Manual Word checks"
                  value={activeReport.summary.manualReviewCount}
                  tone="navy"
                />
                <SummaryMetric
                  label="Passed checks"
                  value={activeReport.summary.passedCount}
                  tone="green"
                />
                <SummaryMetric
                  label="Not automated"
                  value={activeReport.summary.unsupportedCount}
                  tone="neutral"
                />
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap gap-1.5">
                <FilterPill
                  active={issueFilter === "all"}
                  onClick={() => setIssueFilter("all")}
                  label={`All (${activeReport.summary.totalChecks})`}
                />
                <FilterPill
                  active={issueFilter === "needs_correction"}
                  onClick={() => setIssueFilter("needs_correction")}
                  label={`Fixable (${activeReport.summary.needsCorrectionCount})`}
                />
                <FilterPill
                  active={issueFilter === "requires_manual_review"}
                  onClick={() => setIssueFilter("requires_manual_review")}
                  label={`Manual review (${activeReport.summary.manualReviewCount})`}
                />
                <FilterPill
                  active={issueFilter === "passed"}
                  onClick={() => setIssueFilter("passed")}
                  label={`Passed (${activeReport.summary.passedCount})`}
                />
              </div>

              {/* 1. Fixable Issues (Shown First) */}
              {(issueFilter === "all" || issueFilter === "needs_correction") && (
                <div className="rounded-lg border border-[#e2e8f0] bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] px-4 py-3">
                    <h3 className="text-sm font-semibold text-[#0f172a]">
                      Fixable issues ({groupedIssues.fixable.length})
                    </h3>
                    {groupedIssues.fixable.length > 0 && (
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#4338ca]">
                        <input
                          type="checkbox"
                          checked={allFixableSelected}
                          onChange={toggleAllFixable}
                        />
                        Select All Fixes
                      </label>
                    )}
                  </div>
                  {groupedIssues.fixable.length === 0 ? (
                    <p className="px-4 py-4 text-xs text-[#334155]">
                      No automatic formatting fixes are needed for the active rules.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#e2e8f0]">
                      {groupedIssues.fixable.map((issue) => (
                        <IssueRow
                          key={issue.id}
                          issue={issue}
                          checked={selectedRuleKeys.has(issue.ruleKey)}
                          onToggle={() => toggleRuleKey(issue.ruleKey)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 2. Manual Verification in Word */}
              {(issueFilter === "all" || issueFilter === "requires_manual_review") &&
                groupedIssues.manual.length > 0 && (
                  <div className="rounded-lg border border-[#e2e8f0] bg-white">
                    <div className="border-b border-[#e2e8f0] px-4 py-3">
                      <h3 className="text-sm font-semibold text-[#0f172a]">
                        Manual verification in Word ({groupedIssues.manual.length})
                      </h3>
                    </div>
                    <div className="divide-y divide-[#e2e8f0]">
                      {groupedIssues.manual.map((issue) => (
                        <IssueRow
                          key={issue.id}
                          issue={issue}
                          checked={false}
                          onToggle={() => {}}
                        />
                      ))}
                    </div>
                  </div>
                )}

              {/* 3. Unsupported / Print Requirements */}
              {(issueFilter === "all" || issueFilter === "unsupported") &&
                groupedIssues.unsupported.length > 0 && (
                  <div className="rounded-lg border border-[#e2e8f0] bg-white">
                    <div className="border-b border-[#e2e8f0] px-4 py-3">
                      <h3 className="text-sm font-semibold text-[#0f172a]">
                        Not automated ({groupedIssues.unsupported.length})
                      </h3>
                    </div>
                    <div className="divide-y divide-[#e2e8f0]">
                      {groupedIssues.unsupported.map((issue) => (
                        <IssueRow
                          key={issue.id}
                          issue={issue}
                          checked={false}
                          onToggle={() => {}}
                        />
                      ))}
                    </div>
                  </div>
                )}

              {/* 4. Passed Checks (Collapsed by default when viewing All) */}
              {(issueFilter === "all" || issueFilter === "passed") &&
                groupedIssues.passed.length > 0 && (
                  <details
                    open={issueFilter === "passed"}
                    className="rounded-lg border border-[#e2e8f0] bg-white"
                  >
                    <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-semibold text-[#0f172a]">
                      <span>Passed checks ({groupedIssues.passed.length})</span>
                      <ChevronDown className="h-4 w-4 text-[#64748b]" />
                    </summary>
                    <div className="divide-y divide-[#e2e8f0] border-t border-[#e2e8f0]">
                      {groupedIssues.passed.map((issue) => (
                        <IssueRow
                          key={issue.id}
                          issue={issue}
                          checked={false}
                          onToggle={() => {}}
                        />
                      ))}
                    </div>
                  </details>
                )}
            </div>
          )}

          {/* PREVIEW TAB */}
          {activeTab === "preview" && previewData && (
            <div className="rounded-lg border border-[#e2e8f0] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] px-4 py-3">
                <div className="inline-flex rounded-md border border-[#e2e8f0] bg-[#f1f5f9] p-0.5 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("before")}
                    className={`rounded px-3 py-1 transition-colors ${
                      previewMode === "before"
                        ? "bg-white text-[#0f172a] shadow-xs"
                        : "text-[#334155]"
                    }`}
                  >
                    Before
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("after")}
                    className={`rounded px-3 py-1 transition-colors ${
                      previewMode === "after"
                        ? "bg-white text-[#0f172a] shadow-xs"
                        : "text-[#334155]"
                    }`}
                  >
                    After
                  </button>
                </div>

                <label className="inline-flex items-center gap-1.5 text-xs text-[#334155]">
                  <input
                    type="checkbox"
                    checked={showStructureLabels}
                    onChange={(e) => setShowStructureLabels(e.target.checked)}
                  />
                  Show section labels
                </label>
              </div>

              <div className="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5 text-xs text-[#334155] flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748b]" />
                <span>
                  This preview shows approximate styling and structure. Final pagination,
                  page numbers, and Table of Contents fields must be checked in Microsoft
                  Word.
                </span>
              </div>

              <div className="bg-[#f1f5f9]/60 p-4 sm:p-6">
                <div className="mx-auto max-h-[540px] max-w-[740px] space-y-3 overflow-y-auto rounded border border-[#e2e8f0] bg-white px-7 py-7 shadow-xs sm:px-10">
                  {previewData.blocks.map((block) => {
                    const st =
                      previewMode === "after" ? block.afterStyle : block.beforeStyle;
                    return (
                      <div
                        key={block.index}
                        className={`rounded px-2 py-0.5 ${
                          block.hasIssue && previewMode === "before"
                            ? "border-l-2 border-amber-500 bg-amber-50/40"
                            : ""
                        }`}
                        style={{
                          fontFamily:
                            st.fontFamily === "Default" ? "inherit" : st.fontFamily,
                          fontSize: `${Math.min(20, Math.max(11, st.fontSizePt))}px`,
                          lineHeight: st.lineSpacing,
                          textAlign: st.alignment as
                            | "left"
                            | "center"
                            | "right"
                            | "justify",
                          fontWeight: st.bold ? 700 : 400,
                          fontStyle: st.italic ? "italic" : "normal",
                        }}
                      >
                        {showStructureLabels && (
                          <span className="mr-2 inline-block rounded bg-[#f1f5f9] px-1.5 py-0.5 font-sans text-[10px] font-medium uppercase text-[#64748b]">
                            {block.role}
                          </span>
                        )}
                        <span dangerouslySetInnerHTML={{ __html: block.text }} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryMetric({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "amber" | "navy" | "green" | "neutral";
}) {
  const styles = {
    amber: "border-amber-200 bg-amber-50/60 text-amber-950",
    navy: "border-blue-200 bg-blue-50/50 text-[#4338ca]",
    green: "border-emerald-200 bg-emerald-50/50 text-emerald-950",
    neutral: "border-[#e2e8f0] bg-white text-[#0f172a]",
  }[tone];

  return (
    <div className={`rounded-lg border px-3.5 py-3 ${styles}`}>
      <div className="text-xl font-semibold">{value}</div>
      <div className="text-xs opacity-80">{label}</div>
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "border-[#4338ca] bg-[#4338ca] text-white"
          : "border-[#cbd5e1] bg-white text-[#334155] hover:text-[#0f172a]"
      }`}
    >
      {label}
    </button>
  );
}

function FilterPill({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
        active
          ? "bg-[#0f172a] text-white"
          : "bg-[#f1f5f9] text-[#334155] hover:text-[#0f172a]"
      }`}
    >
      {label}
    </button>
  );
}

function formatIssueForDisplay(issue: FormattingIssue): {
  title: string;
  description: string;
  expected: string;
  actual: string;
} {
  let title = issue.title;
  let description = issue.description;
  let expected = issue.expected;
  let actual = issue.actual;

  if (issue.id === "page-numbering-fields") {
    title = "Page numbering";
    description =
      issue.status === "passed"
        ? "Footer page numbers and section numbering transitions are set up."
        : "Page numbers are not set up in the document footer. Apply formatting to add footer page numbers.";
    expected = expected.replace(/Footer PAGE field\s*/i, "Footer ");
    actual = actual.replace(/No footerReference/i, "No footer page numbers");
  } else if (issue.id === "page-margins") {
    title = "Page margins";
  } else if (issue.id === "page-dimensions") {
    title = "Paper size & orientation";
  } else if (issue.id === "toc-field-update") {
    description =
      "Dynamic Word lists are preserved. Open the downloaded file in Microsoft Word and press Ctrl+A then F9 to update page numbers.";
  } else if (issue.id.startsWith("unsupported-req-")) {
    title = "Manual or print requirement";
    actual = "Check manually before submission";
  } else if (issue.id === "title-page-missing-info") {
    title = "Title page details";
    description =
      "Some title page details were not detected. You can enter them under Advanced settings → Title page details.";
  }

  return { title, description, expected, actual };
}

function IssueRow({
  issue,
  checked,
  onToggle,
}: {
  issue: FormattingIssue;
  checked: boolean;
  onToggle: () => void;
}) {
  const display = formatIssueForDisplay(issue);

  const statusStyles: Record<FormattingIssue["status"], string> = {
    needs_correction: "bg-amber-50 text-amber-900 border-amber-200",
    requires_manual_review: "bg-blue-50 text-[#4338ca] border-blue-200",
    passed: "bg-emerald-50 text-emerald-800 border-emerald-200",
    unsupported: "bg-[#f1f5f9] text-[#334155] border-[#e2e8f0]",
  };

  const statusLabels: Record<FormattingIssue["status"], string> = {
    needs_correction: "Needs fix",
    requires_manual_review: "Check in Word",
    passed: "Passed",
    unsupported: "Not automated",
  };

  return (
    <div className="px-4 py-3 text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          {issue.status === "needs_correction" && (
            <input
              type="checkbox"
              checked={checked}
              onChange={onToggle}
              className="mt-0.5"
              aria-label={`Include ${display.title}`}
            />
          )}
          <div>
            <p className="text-sm font-medium text-[#0f172a]">{display.title}</p>
            <p className="mt-0.5 text-[#334155]">{display.description}</p>
          </div>
        </div>
        <span
          className={`shrink-0 rounded border px-2 py-0.5 text-[11px] font-medium ${
            statusStyles[issue.status]
          }`}
        >
          {statusLabels[issue.status]}
        </span>
      </div>

      <div className="mt-2 grid gap-2 rounded bg-[#f8fafc] px-3 py-2 text-[#334155] sm:ml-6 sm:grid-cols-2">
        <div>
          <span className="font-medium text-[#0f172a]">Expected:</span>{" "}
          {display.expected}
        </div>
        <div>
          <span className="font-medium text-[#0f172a]">Current:</span>{" "}
          {display.actual}
        </div>
      </div>
    </div>
  );
}
