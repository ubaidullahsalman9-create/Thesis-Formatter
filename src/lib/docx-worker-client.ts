import type {
  FormattingRuleSet,
  UniversityPreset,
  UserTitlePageMetadata,
} from "@/engine/schema";
import type { ParagraphRole } from "@/engine/structure-detector";
import type { DocxPackageStats } from "@/engine/docx-package";
import type { DocumentAnalysisReport } from "@/engine/analyzer";
import type { FormattingExecutionResult } from "@/engine/formatter";
import type { DocumentPreviewData } from "@/engine/preview";
import type { WorkerRequest, WorkerResponse } from "@/workers/docx.worker";

export interface AnalyzePreviewOutput {
  stats: DocxPackageStats;
  warnings: string[];
  report: DocumentAnalysisReport;
  preview: DocumentPreviewData;
}

export interface FormatDocxOutput {
  outputBytes: Uint8Array;
  execution: FormattingExecutionResult;
  postReport: DocumentAnalysisReport;
  preview: DocumentPreviewData;
}

export class DocxWorkerClient {
  private worker: Worker | null = null;
  private activeReject: ((err: Error) => void) | null = null;

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL("../workers/docx.worker.ts", import.meta.url), {
        type: "module",
      });
    }
    return this.worker;
  }

  public cancel(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    if (this.activeReject) {
      this.activeReject(new Error("Operation cancelled by user."));
      this.activeReject = null;
    }
  }

  public dispose(): void {
    this.cancel();
  }

  public async analyzeAndPreview(
    fileName: string,
    bytes: Uint8Array,
    rules: FormattingRuleSet,
    onProgress?: (percent: number, stage: string) => void,
    options?: {
      preset?: UniversityPreset;
      manualOverrides?: Record<number, ParagraphRole>;
      userTitleMeta?: Partial<UserTitlePageMetadata>;
    }
  ): Promise<AnalyzePreviewOutput> {
    const bufferCopy = bytes.slice().buffer;
    const req: WorkerRequest = {
      id: `req-${Date.now()}`,
      type: "ANALYZE_AND_PREVIEW",
      fileName,
      bytes: bufferCopy,
      rules,
      preset: options?.preset,
      manualOverrides: options?.manualOverrides,
      userTitleMeta: options?.userTitleMeta,
    };

    const res = await this.runRequest(req, [bufferCopy], onProgress);
    if (res.type !== "ANALYZE_AND_PREVIEW_RESULT") {
      throw new Error("Unexpected worker response.");
    }
    return {
      stats: res.stats,
      warnings: res.warnings,
      report: res.report,
      preview: res.preview,
    };
  }

  public async formatDocx(
    fileName: string,
    bytes: Uint8Array,
    rules: FormattingRuleSet,
    selectedRuleKeys?: string[],
    onProgress?: (percent: number, stage: string) => void,
    options?: {
      preset?: UniversityPreset;
      manualOverrides?: Record<number, ParagraphRole>;
      userTitleMeta?: Partial<UserTitlePageMetadata>;
    }
  ): Promise<FormatDocxOutput> {
    const bufferCopy = bytes.slice().buffer;
    const req: WorkerRequest = {
      id: `req-${Date.now()}`,
      type: "FORMAT_DOCX",
      fileName,
      bytes: bufferCopy,
      rules,
      selectedRuleKeys,
      preset: options?.preset,
      manualOverrides: options?.manualOverrides,
      userTitleMeta: options?.userTitleMeta,
    };

    const res = await this.runRequest(req, [bufferCopy], onProgress);
    if (res.type !== "FORMAT_DOCX_RESULT") {
      throw new Error("Unexpected worker response.");
    }
    return {
      outputBytes: new Uint8Array(res.outputBytes),
      execution: res.execution,
      postReport: res.postReport,
      preview: res.preview,
    };
  }

  private runRequest(
    req: WorkerRequest,
    transferables: Transferable[],
    onProgress?: (percent: number, stage: string) => void
  ): Promise<WorkerResponse> {
    return new Promise((resolve, reject) => {
      const worker = this.ensureWorker();
      this.activeReject = reject;

      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const data = event.data;
        if (data.id !== req.id) return;

        if (data.type === "PROGRESS") {
          onProgress?.(data.percent, data.stage);
          return;
        }
        this.activeReject = null;
        if (data.type === "ERROR") {
          reject(new Error(data.error));
          return;
        }
        resolve(data);
      };

      worker.onerror = (err) => {
        this.activeReject = null;
        reject(new Error(err.message || "Web Worker execution failed."));
      };

      worker.postMessage(req, transferables);
    });
  }
}
