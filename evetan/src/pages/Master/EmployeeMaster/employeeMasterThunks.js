// employeeMasterThunks.js
import { createAsyncThunk } from '@reduxjs/toolkit';
import * as employeeApis from '../../../services/employeeMasterApis/api';
import {
  setMasterData,
  setLoading,
  setError,
  setLastFetched,
} from '@dataman-erp/redux_states';

export const fetchMasterData = createAsyncThunk(
  'employeeMaster/fetchMasterData',
  async (config = {}, { dispatch, rejectWithValue }) => {
    try {
     // // console.log('🔄 fetchMasterData thunk started with config:', config);
      dispatch(setLoading(true));
      dispatch(setError(null));

      // If single call works, then try all
  //    // console.log('📡 Starting all API calls...');
      const apiPromises = [
        employeeApis.getGender(config),
        employeeApis.getRuleCode(config),
        employeeApis.getInitials(config),
        employeeApis.getMaritalStatus(config),
        employeeApis.getReligion(config),
        employeeApis.getZone(config),
        employeeApis.getBloodGroup(config),
        employeeApis.getShift(config),
        employeeApis.getWeekDays(config),
        employeeApis.getEmployeeLeftType(config),
        employeeApis.getFilterNature(config),
        employeeApis.getDesignation(config),
        employeeApis.getCountry(config),
        employeeApis.getDepartment(config),
        employeeApis.getEmpType(config),
        employeeApis.getJobType(config),
        employeeApis.getAllowancesCaption(config),
        employeeApis.getDefaultValues(config)
        // employeeApis.getLeaveNature(config),
      ];
      const results = await Promise.all(apiPromises);

     // // console.log('✅ All API calls completed:', results);

      const masterData = {
        gender: results[0]?.data?.data || [],
        ruleCode: results[1]?.data?.data || [],
        initials: results[2]?.data?.data || [],
        maritalStatus: results[3]?.data?.data || [],
        religion: results[4]?.data?.data || [],
        zone: results[5]?.data?.data || [],
        bloodGroup: results[6]?.data?.data || [],
        shift: results[7]?.data?.data || [],
        weekDays: results[8]?.data?.data || [],
        employeeLeftType: results[9]?.data?.data || [],
        filterNature: results[10]?.data?.data || [],
        designation: results[11]?.data?.data || [],
        country: results[12]?.data?.data || [],
        department: results[13]?.data?.data || [],
        employeeType: results[14]?.data?.data || [],
        jobType: results[15]?.data?.data || [],
        allowancesCaption: results[16]?.data?.data || [],
        hrEpfBasic: results[17]?.data?.data?.hrEpfBasic,
        // leaveNature: results[16]?.data?.data || [],
      };

    //  // console.log('📦 Master data prepared:', masterData);
      dispatch(setMasterData(masterData));
      dispatch(setLastFetched());
      dispatch(setLoading(false));

      return masterData;
    } catch (error) {
      console.error('❌ fetchMasterData error:', error);
      dispatch(setLoading(false));
      dispatch(setError(error.message || 'Failed to fetch master data'));
      return rejectWithValue(error.message || 'Failed to fetch master data');
    }
  }
);
