// attendanceReportSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { Dayjs } from 'dayjs';
import {
  getSiteInfo,
  getDepartment,
  getEmployee,
  RECORD_TYPE_OPTIONS,
  type SiteInfo,
  type DepartmentInfo,
  type EmployeeInfo,
  type RecordType,
  type DesignationInfo,
  type DistributorInfo,
  ApiConfig,
} from '../../../services/AttendanceRegisterApis/api';
import type { ReportPayload } from './filterModelType';
import dayjs from 'dayjs';

// ─── Field Value Types ────────────────────────────────────────────────────────

/** Normalised selection item stored in state for every dropdown type */
export interface SelectionItem {
  code: string;
  name: string;
}

/** Per-field runtime state */
export interface FieldState {
  hidden: boolean;
  value: string | SelectionItem[] | SelectionItem | null; // ← string instead of Dayjs
}

// ─── Options State ────────────────────────────────────────────────────────────

export interface OptionsState {
  sites: SiteInfo[];
  departments: DepartmentInfo[];
  employees: EmployeeInfo[];
  recordTypes: RecordType[];
  // Designation / Distributor — extend when endpoints are available
  designations: DesignationInfo[];
  distributors: DistributorInfo[];
  loading: {
    sites: boolean;
    departments: boolean;
    employees: boolean;
  };
  error: string | null;
}

// ─── Slice State ──────────────────────────────────────────────────────────────

export interface AttendanceReportState {
  fields: Record<string, FieldState>;
  options: OptionsState;
  exportLoading: string | null; // which export button is spinning
}

// ─── Field Keys (must match filter `key` values) ──────────────────────────────

const FIELD_KEYS = [
  'fromDate',
  'toDate',
  'site',
  'department',
  'employee',
  'recordType',
  // 'designation',
  // 'distributor',
] as const;

type FieldKey = (typeof FIELD_KEYS)[number];

const MULTI_VALUE_KEYS: FieldKey[] = [
  'site',
  'department',
  'employee',
  // 'designation',
];

const initFields = (): Record<string, FieldState> => {
  const fields: Record<string, FieldState> = {};
  FIELD_KEYS.forEach((key) => {
    fields[key] = {
      hidden: false,
      value: MULTI_VALUE_KEYS.includes(key) ? [] : null,
    };
  });
  return fields;
};

const initialState: AttendanceReportState = {
  fields: initFields(),
  options: {
    sites: [],
    departments: [],
    employees: [],
    recordTypes: RECORD_TYPE_OPTIONS,
    designations: [],
    distributors: [],
    loading: { sites: false, departments: false, employees: false },
    error: null,
  },
  exportLoading: null,
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchSites = createAsyncThunk(
  'attendanceReport/fetchSites',
  async (config: ApiConfig, { rejectWithValue }) => {
    try {
      const data = await getSiteInfo(config);
      return (data as SiteInfo[]) ?? [];
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchDepartments = createAsyncThunk(
  'attendanceReport/fetchDepartments',
  async (config: ApiConfig, { rejectWithValue }) => {
    try {
      const data = await getDepartment(config);
      return (data as DepartmentInfo[]) ?? [];
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchEmployees = createAsyncThunk<
  EmployeeInfo[],
  { departmentcode: string; config: ApiConfig },
  { rejectValue: string }
>(
  'attendanceReport/fetchEmployees',
  async ({ departmentcode, config }, thunkAPI) => {
    try {
      const data = await getEmployee(departmentcode, config);
      return (data as EmployeeInfo[]) ?? [];
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

// ─── Payload Builder ──────────────────────────────────────────────────────────

/** Builds the final payload object from current field state. */
export const buildReportPayload = (
  fields: Record<string, FieldState>,
  captions: Record<string, string>
): ReportPayload => {
  const payload: ReportPayload = {};

  Object.entries(fields).forEach(([key, state]) => {
    const caption = captions[key] ?? key;
    const tag2nd = state.hidden ? '1' : '';
    let text = '';
    let tag = '';

    if (state.value === null || state.value === undefined) {
      // nothing selected
    } else if (Array.isArray(state.value)) {
      // Select / MultiColumnSelect
      const arr = state.value as SelectionItem[];
      text = arr.map((v) => v.name).join(',');
      tag = arr.map((v) => v.code).join(',');
    } else if (typeof state.value === 'object' && 'code' in state.value) {
      // Help / MultiColumnHelp
      const v = state.value as SelectionItem;
      text = v.name;
      tag = v.code;
    } else {
      // Date stored as ISO string (e.g. "2025-01-15T00:00:00.000Z")
      if (typeof state.value === 'string') {
        const d = dayjs(state.value);
        text = d.isValid() ? d.format('YYYY-MM-DD') : '';
      }
    }

    payload[key] = { fieldCaption: caption, text, tag, tag2nd };
  });

  return payload;
};

// ─── Slice ────────────────────────────────────────────────────────────────────

const attendanceReportSlice = createSlice({
  name: 'attendanceReport',
  initialState,
  reducers: {
    /** Set the hide flag for a single field */
    setFieldHidden(
      state,
      action: PayloadAction<{ key: string; hidden: boolean }>
    ) {
      const { key, hidden } = action.payload;
      if (state.fields[key]) state.fields[key].hidden = hidden;
    },

    /** Set the value for a single field */
    setFieldValue(state, action: PayloadAction<{ key: string; value: any }>) {
      const { key, value } = action.payload;
      if (state.fields[key]) state.fields[key].value = value;
    },

    /** Toggle hide on all fields */
    toggleAllHidden(state) {
      const allHidden = Object.values(state.fields).every((f) => f.hidden);
      Object.keys(state.fields).forEach((k) => {
        state.fields[k].hidden = !allHidden;
      });
    },

    /** Reset all fields to initial state */
    resetFields(state) {
      state.fields = initFields();
    },

    setExportLoading(state, action: PayloadAction<string | null>) {
      state.exportLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Sites
    builder
      .addCase(fetchSites.pending, (state) => {
        state.options.loading.sites = true;
        state.options.error = null;
      })
      .addCase(fetchSites.fulfilled, (state, action) => {
        console.log('fetchSites', action.payload);
        state.options.loading.sites = false;
        state.options.sites = action.payload;
      })
      .addCase(fetchSites.rejected, (state, action) => {
        state.options.loading.sites = false;
        state.options.error = action.payload as string;
      });

    // Departments
    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.options.loading.departments = true;
        state.options.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.options.loading.departments = false;
        state.options.departments = action.payload;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.options.loading.departments = false;
        state.options.error = action.payload as string;
      });

    // Employees
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.options.loading.employees = true;
        state.options.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.options.loading.employees = false;
        state.options.employees = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.options.loading.employees = false;
        state.options.error = action.payload as string;
      });
  },
});

export const {
  setFieldHidden,
  setFieldValue,
  toggleAllHidden,
  resetFields,
  setExportLoading,
} = attendanceReportSlice.actions;

export default attendanceReportSlice.reducer;
