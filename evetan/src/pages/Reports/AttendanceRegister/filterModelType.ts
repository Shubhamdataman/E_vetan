// ─── Filter Model Types ───────────────────────────────────────────────────────

export interface ReportFilterObj {
  text: string;
  tag: string;
  tag2nd: string;
  caption: string;
  key: string;
  options: any[];
  type: string; // 'Date' | 'Select' | 'Help' | 'MultiColumnSelect' | 'MultiColumnHelp'
}

export type ReportFilterArray = ReportFilterObj[];

// ─── Payload shape sent to backend ───────────────────────────────────────────

export interface FilterPayloadField {
  fieldCaption: string;
  text: string;   // comma-separated display names  (empty for Date/text)
  tag: string;    // comma-separated codes           (empty for Date/text)
  tag2nd: string; // "1" = hidden in report, "" = visible
}

export type ReportPayload = Record<string, FilterPayloadField>;
