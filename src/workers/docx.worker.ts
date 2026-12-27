/// <reference lib="webworker" />

import { initPortableXmlAdapter } from "../engine/xml-node-adapter";
import { loadDocxPackage, exportDocxPackage, type DocxPackageStats } from "../engine/docx-package";
import { analyzeDocxAgainstRules, type DocumentAnalysisReport } from "../engine/analyzer";
import { applyFormattingRules, type FormattingExecutionResult } from "../engine/formatter";
import { buildDocumentPreview, type DocumentPreviewData } from "../engine/preview";
import type {
  FormattingRuleSet,
  UniversityPreset,
  UserTitlePageMetadata,
} from "../engine/schema";
import type { ParagraphRole } from "../engine/structure-detector";

initPortableXmlAdapter();

export type WorkerRequest =
  | {
      id: string;
      type: "ANALYZE_AND_PREVIEW";
      fileName: string;
      bytes: ArrayBuffer;
      rules: FormattingRuleSet;
      preset?: UniversityPreset;
      manualOverrides?: Record<number, ParagraphRole>;
      userTitleMeta?: Partial<UserTitlePageMetadata>;
    }
  | {
      id: string;
      type: "FORMAT_DOCX";
      fileName: string;
      bytes: ArrayBuffer;
      rules: FormattingRuleSet;
      selectedRuleKeys?: string[];
      preset?: UniversityPreset;
      manualOverrides?: Record<number, ParagraphRole>;
      userTitleMeta?: Partial<UserTitlePageMetadata>;
    };

export type WorkerResponse =
  | {
      id: string;
      type: "PROGRESS";
      percent: number;
      stage: string;
    }
  | {
      id: string;
      type: "ANALYZE_AND_PREVIEW_RESULT";
      stats: DocxPackageStats;
      warnings: string[];
      report: DocumentAnalysisReport;
      preview: DocumentPreviewData;
    }
  | {
      id: string;
      type: "FORMAT_DOCX_RESULT";
      outputBytes: ArrayBuffer;
      execution: FormattingExecutionResult;
      postReport: DocumentAnalysisReport;
      preview: DocumentPreviewData;
    }
  | {
      id: string;
      type: "ERROR";
      error: string;
    };

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;

  try {
    if (req.type === "ANALYZE_AND_PREVIEW") {
      postProgress(req.id, 15, "Validating DOCX package & security limits...");
      const pkg = await loadDocxPackage(req.fileName, new Uint8Array(req.bytes));

      postProgress(req.id, 55, "Analyzing styles, sections, and paragraphs...");
      const report = analyzeDocxAgainstRules(pkg, req.rules, {
        preset: req.preset,
        manualOverrides: req.manualOverrides,
        userTitleMeta: req.userTitleMeta,
      });

      postProgress(req.id, 85, "Building sanitized document preview...");
      const preview = buildDocumentPreview(pkg, req.rules);

      postProgress(req.id, 100, "Analysis complete");
      const msg: WorkerResponse = {
        id: req.id,
        type: "ANALYZE_AND_PREVIEW_RESULT",
        stats: pkg.stats,
        warnings: pkg.warnings,
        report,
        preview,
      };
      self.postMessage(msg);
      return;
    }

    if (req.type === "FORMAT_DOCX") {
      postProgress(req.id, 15, "Loading original DOCX package...");
      const pkg = await loadDocxPackage(req.fileName, new Uint8Array(req.bytes));

      postProgress(req.id, 45, "Applying formatting rules to Word Open XML...");
      const selectedSet = req.selectedRuleKeys
        ? new Set(req.selectedRuleKeys)
        : undefined;
      const execution = await applyFormattingRules(
        pkg,
        req.rules,
        selectedSet,
        req.manualOverrides,
        req.userTitleMeta
      );

      postProgress(req.id, 70, "Verifying formatted document...");
      const postReport = analyzeDocxAgainstRules(pkg, req.rules, {
        preset: req.preset,
        manualOverrides: req.manualOverrides,
        userTitleMeta: req.userTitleMeta,
      });
      const preview = buildDocumentPreview(pkg, req.rules);

      postProgress(req.id, 90, "Rebuilding valid DOCX archive...");
      const outputUint8 = await exportDocxPackage(pkg);
      const outputBuffer = outputUint8.buffer.slice(
        outputUint8.byteOffset,
        outputUint8.byteOffset + outputUint8.byteLength
      ) as ArrayBuffer;

      postProgress(req.id, 100, "Formatting complete");
      const msg: WorkerResponse = {
        id: req.id,
        type: "FORMAT_DOCX_RESULT",
        outputBytes: outputBuffer,
        execution,
        postReport,
        preview,
      };
      self.postMessage(msg, [outputBuffer]);
      return;
    }
  } catch (err) {
    const msg: WorkerResponse = {
      id: req.id,
      type: "ERROR",
      error: err instanceof Error ? err.message : "Unknown document processing error.",
    };
    self.postMessage(msg);
  }
};

function postProgress(id: string, percent: number, stage: string): void {
  const msg: WorkerResponse = { id, type: "PROGRESS", percent, stage };
  self.postMessage(msg);
}
