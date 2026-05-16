// shared-lib/src/reportFilter/createReportSlice.ts

import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  BaseReportConfig,
  ConfiguredReportConfig,
  FieldState,
  FetchAllArg,
  FetchAllResult,
  FetchAllReject,
} from './types';

// ← No AsyncThunk import, no FetchAllThunk alias — not needed

export function createReportSlice(name: string, config: BaseReportConfig) {
  // ── Unified fetchAll thunk ─────────────────────────────────────────────────
  // Let TypeScript infer the return type from createAsyncThunk directly
  const fetchAll = createAsyncThunk<
    FetchAllResult,
    FetchAllArg,
    { rejectValue: FetchAllReject }
  >(
    `${name}/fetchAll`,
    async ({ key, apiConfig, deps }, { rejectWithValue }) => {
      const loader = config.fetchOptions[key];
      if (!loader) return { key, data: [] };
      try {
        const data = await loader(apiConfig, deps);
        return { key, data: data ?? [] };
      } catch (e: any) {
        return rejectWithValue({ key, message: e.message });
      }
    }
  );

  // ── Initial fields ─────────────────────────────────────────────────────────
  const initFields = (): Record<string, FieldState> => {
    return Object.fromEntries(
      config.filters.map((f) => [
        f.key,
        {
          hidden: false,
          value: ['Select', 'MultiColumnSelect'].includes(f.type) ? [] : null,
        },
      ])
    );
  };

  // ── Initial options ────────────────────────────────────────────────────────
  const initOptions = (): Record<string, any[]> => {
    return Object.fromEntries(
      Object.keys(config.fetchOptions).map((k) => [k, []])
    );
  };

  // ── Slice ──────────────────────────────────────────────────────────────────
  const slice = createSlice({
    name,
    initialState: {
      fields: initFields(),
      options: initOptions(),
      exportLoading: null as string | null,
    },
    reducers: {
      setFieldValue(state, action: PayloadAction<{ key: string; value: any }>) {
        if (state.fields[action.payload.key]) {
          state.fields[action.payload.key].value = action.payload.value;
        }
      },
      setFieldHidden(
        state,
        action: PayloadAction<{ key: string; hidden: boolean }>
      ) {
        if (state.fields[action.payload.key]) {
          state.fields[action.payload.key].hidden = action.payload.hidden;
        }
      },
      toggleAllHidden(state) {
        const allHidden = Object.values(state.fields).every((f) => f.hidden);
        Object.keys(state.fields).forEach((k) => {
          state.fields[k].hidden = !allHidden;
        });
      },
      resetFields(state) {
        state.fields = initFields();
      },
      setExportLoading(state, action: PayloadAction<string | null>) {
        state.exportLoading = action.payload;
      },
    },
    extraReducers: (builder) => {
      builder
        .addCase(fetchAll.fulfilled, (state, action) => {
          state.options[action.payload.key] = action.payload.data;
        })
        .addCase(fetchAll.rejected, (state, action) => {
          console.error(
            `[${name}] fetchAll rejected for "${action.payload?.key}":`,
            action.payload?.message
          );
        });
    },
  });

  // ── Inject actions + thunks into fullConfig ────────────────────────────────
  const fullConfig: ConfiguredReportConfig = {
    ...config,
    actions: {
      setFieldValue: slice.actions.setFieldValue,
      setFieldHidden: slice.actions.setFieldHidden,
      toggleAllHidden: slice.actions.toggleAllHidden,
      resetFields: slice.actions.resetFields,
      setExportLoading: slice.actions.setExportLoading,
    },
    thunks: { fetchAll },
  };

  return {
    slice,
    fullConfig,
    actions: slice.actions,
    thunks: { fetchAll },
  };
}
