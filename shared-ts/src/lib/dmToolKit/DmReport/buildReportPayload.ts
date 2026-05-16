// shared-lib/src/reportFilter/buildReportPayload.ts

import dayjs from 'dayjs';
import type {
  FieldState,
  ReportPayload,
  SelectionItem,
  FieldFormatter,
} from './types';

export const buildReportPayload = (
  fields: Record<string, FieldState>,
  captions: Record<string, string>,
  fieldFormatters?: Record<string, FieldFormatter> // ← new
): ReportPayload => {
  const payload: ReportPayload = {};

  Object.entries(fields).forEach(([key, state]) => {
    const caption = captions[key] ?? key;
    const tag2nd = state.hidden ? '1' : '';
    const formatter = fieldFormatters?.[key];
    let text = '';
    let tag = '';

    if (state.value === null || state.value === undefined) {
      // nothing selected — text and tag stay empty
    } else if (Array.isArray(state.value)) {
      // Select / MultiColumnSelect
      const arr = state.value as SelectionItem[];
      text = formatter?.formatText
        ? formatter.formatText(arr)
        : arr.map((v) => v.name).join(',');
      tag = formatter?.formatTag
        ? formatter.formatTag(arr)
        : arr.map((v) => v.code).join(',');
    } else if (typeof state.value === 'object' && 'code' in state.value) {
  
      // Help / MultiColumnHelp — single SelectionItem
      const v = state.value as SelectionItem;
      text = formatter?.formatText ? formatter.formatText(v) : v.name;
      tag = formatter?.formatTag ? formatter.formatTag(v) : v.code; 
    } else if (typeof state.value === 'string') {
      // Date / MonthYear — stored as ISO string
      if (formatter?.formatText) {
        text = formatter.formatText(state.value);
      } else {
        const d = dayjs(state.value);
        text = d.isValid() ? d.format('YYYY-MM-DD') : '';
      }
      if (formatter?.formatTag) {
        tag = formatter.formatTag(state.value);
      }
    }

    payload[key] = { fieldCaption: caption, text, tag, tag2nd };
  });

  return payload;
};
