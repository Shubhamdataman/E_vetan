// leaveApprovalSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  getDepartment,
  getLeaveApprovalList,
  updateLeaveStatus,
  Department,
  LeaveApprovalItem,
  UpdateLeaveStatusRequest,
  ApiConfig,
} from '../../../services/LeaveApproval/api';

// ─── State ────────────────────────────────────────────────────────────────────

export interface LeaveApprovalState {
  departments: Department[];
  departmentsLoading: boolean;
  selectedDepartment: Department | null;
  selectedStatusCode: string | null;
  leaveList: LeaveApprovalItem[];
  leaveListLoading: boolean;
  updateLoading: boolean;
  error: string | null;
}

const initialState: LeaveApprovalState = {
  departments: [],
  departmentsLoading: false,
  selectedDepartment: null,
  selectedStatusCode: '0',
  leaveList: [],
  leaveListLoading: false,
  updateLoading: false,
  error: null,
};

// ─── Thunk Argument Types ─────────────────────────────────────────────────────

// Each thunk bundles its data + config together so the component
// can pass the Authorization header without the slice knowing about auth.

export interface FetchLeaveListArg {
  departmentCode: string;
  statusCode: string;
  config: ApiConfig;
}

export interface SubmitLeaveStatusArg {
  payload: UpdateLeaveStatusRequest;
  config: ApiConfig;
}

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchDepartments = createAsyncThunk(
  'leaveApproval/fetchDepartments',
  async (config: ApiConfig, { rejectWithValue }) => {
    try {
      const result = await getDepartment(config);
      return (result as Department[]) ?? [];
    } catch (err: any) {
      return rejectWithValue(err.message ?? 'Failed to fetch departments');
    }
  }
);

export const fetchLeaveApprovalList = createAsyncThunk(
  'leaveApproval/fetchLeaveApprovalList',
  async (
    { departmentCode, statusCode, config }: FetchLeaveListArg,
    { rejectWithValue }
  ) => {
    try {
      const result = await getLeaveApprovalList(
        departmentCode,
        statusCode,
        config
      );
      return (result as LeaveApprovalItem[]) ?? [];
    } catch (err: any) {
      return rejectWithValue(err.message ?? 'Failed to fetch leave list');
    }
  }
);

export const submitLeaveStatusUpdate = createAsyncThunk(
  'leaveApproval/submitLeaveStatusUpdate',
  async ({ payload, config }: SubmitLeaveStatusArg, { rejectWithValue }) => {
    try {
      await updateLeaveStatus(payload, config);
      return payload;
    } catch (err: any) {
      return rejectWithValue(err.message ?? 'Failed to update leave status');
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const leaveApprovalSlice = createSlice({
  name: 'leaveApproval',
  initialState,
  reducers: {
    setSelectedDepartment(state, action: PayloadAction<Department | null>) {
      state.selectedDepartment = action.payload;
      state.leaveList = [];
    },
    setSelectedStatusCode(state, action: PayloadAction<string | null>) {
      state.selectedStatusCode = action.payload;
    },
    clearLeaveList(state) {
      state.leaveList = [];
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.departmentsLoading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        // console.log('fetchDepartments', action.payload);
        state.departmentsLoading = false;
        state.departments = action.payload;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.departmentsLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(fetchLeaveApprovalList.pending, (state) => {
        state.leaveListLoading = true;
        state.leaveList = []; // clear immediately so no stale row ids linger
        state.error = null;
      })
      .addCase(fetchLeaveApprovalList.fulfilled, (state, action) => {
        state.leaveListLoading = false;
        state.leaveList = action.payload;
      })
      .addCase(fetchLeaveApprovalList.rejected, (state, action) => {
        state.leaveListLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(submitLeaveStatusUpdate.pending, (state) => {
        state.updateLoading = true;
        state.error = null;
      })
      .addCase(submitLeaveStatusUpdate.fulfilled, (state) => {
        state.updateLoading = false;
      })
      .addCase(submitLeaveStatusUpdate.rejected, (state, action) => {
        state.updateLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setSelectedDepartment,
  setSelectedStatusCode,
  clearLeaveList,
  clearError,
} = leaveApprovalSlice.actions;

export default leaveApprovalSlice.reducer;
