// shared-lib/src/reportFilter/types.ts

import type { AsyncThunk } from '@reduxjs/toolkit';

// ── fetchAll thunk argument/result types (shared between types + slice) ──────
export type FetchAllArg = { key: string; apiConfig: any; deps?: any };
export type FetchAllResult = { key: string; data: any[] };
export type FetchAllReject = { key: string; message: string };

export interface ApiConfig {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
}

export interface FieldFormatter {
  formatText?: (value: any) => string;
  formatTag?: (value: any) => string;
}

// ─── Primitives ───────────────────────────────────────────────────────────────

export interface SelectionItem {
  code: string;
  name: string;
}

export interface FieldState {
  hidden: boolean;
  value: string | SelectionItem[] | SelectionItem | null;
}

// ─── ColDef ───────────────────────────────────────────────────────────────────

export interface ColDef {
  key: string;
  header: string;
  width: number | string;
  badge?: boolean;
}

// ─── ReportPayload ────────────────────────────────────────────────────────────

export interface ReportPayloadField {
  fieldCaption: string;
  text: string;
  tag: string;
  tag2nd: string;
}

export type ReportPayload = Record<string, ReportPayloadField>;

// ─── FilterDef ────────────────────────────────────────────────────────────────

export type FilterType =
  | 'Date'
  | 'MonthYear' // month+year picker, stores ISO of 1st of month
  | 'Select'
  | 'Help'
  | 'MultiColumnSelect'
  | 'MultiColumnHelp'
  | 'Text';

export interface FilterDef {
  key: string;
  caption: string;
  type: FilterType;
  mandatory?: boolean;
  colDefs?: ColDef[];
  getCode?: (raw: any) => string;
  getName?: (raw: any) => string;
}

// ─── ExportButtonDef ──────────────────────────────────────────────────────────

export interface ExportButtonDef {
  type: string;
  label: string;
  icon: React.ComponentType<any>;
  color: string;
  handler: (payload: ReportPayload, apiConfig: ApiConfig) => Promise<void>;
}

export interface BaseReportConfig {
  title: string;
  titleIcon?: React.ComponentType<any>;
  filters: FilterDef[];
  mandatoryKeys?: string[];
  fetchOptions: Record<
    string,
    (config: ApiConfig, deps?: any) => Promise<any[]>
  >;
  optionDependencies?: Record<string, string[]>;
  crossExcludeOptions?: Record<string, string>;
  fieldFormatters?: Record<string, FieldFormatter>;
  dateRangeMaxDays?: number;
  exportButtons: ExportButtonDef[];
}

export interface ConfiguredReportConfig extends BaseReportConfig {
  actions: {
    setFieldValue: (p: { key: string; value: any }) => any;
    setFieldHidden: (p: { key: string; hidden: boolean }) => any;
    toggleAllHidden: () => any;
    resetFields: () => any;
    setExportLoading: (v: string | null) => any;
  };
  thunks: {
    fetchAll: AsyncThunk<
      FetchAllResult,
      FetchAllArg,
      { rejectValue: FetchAllReject }
    >;
  };
}

// ─── ReportConfig ─────────────────────────────────────────────────────────────

export type ReportConfig = BaseReportConfig | ConfiguredReportConfig;
// Type guard — use this in ReportFilterPage
export const isConfigured = (c: ReportConfig): c is ConfiguredReportConfig => {
  return (
    'actions' in c && 'thunks' in c && c.actions != null && c.thunks != null
  );
};
