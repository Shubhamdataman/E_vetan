// leaveStructureSlice.js - CORRECTED VERSION
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  empLeaveStructureDTO: [],
};

const leaveStructureSlice = createSlice({
  name: 'leaveStructure',
  initialState,
  reducers: {
    // updateLeaveStructure: (state, action) => {
    //     state.empLeaveStructureDTO = action.payload.empLeaveStructureDTO;
    // },
    // Universal update for any field or nested field
    updateLeaveStructure: (state, action) => {
      state.empLeaveStructureDTO = action.payload.empLeaveStructureDTO
    },
    resetLeaveStructureData: () => initialState,
  },
});

export const { updateLeaveStructure, resetLeaveStructureData } = leaveStructureSlice.actions;
export default leaveStructureSlice.reducer;