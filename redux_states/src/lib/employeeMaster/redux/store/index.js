import { configureStore } from "@reduxjs/toolkit";
import employeeMasterReducer from '../store/slices/employeeMasterSlice';
import details1Reducer from '../store/slices/details1Slice';
import leaveStructureReducer from '../store/slices/leaveStructureSlice';
import salaryStructureReducer from '../store/slices/salaryStructureSlice';
const empStore = configureStore({
    reducer: {
        employeeMaster: employeeMasterReducer,
        details1: details1Reducer,
        leaveStructure: leaveStructureReducer,
        salaryStructure: salaryStructureReducer
    }
})

export default empStore;