import axios from 'axios';
import { showToast } from '@dataman-erp/shared';

const ApiUrl = 'http://192.168.6.45:6065/api/v1/';

const handleRequest = async (request, returnFull = false) => {
  try {
    const response = await request;

    if (response?.status === 200) {
      if (response?.message) {
        showToast(response.message); // fixed: showToast(message) → showToast(response.message)
      }
      return returnFull ? response : response.data;
    }
  } catch (error) {
    console.error('API Error:', error);
    showToast('Something went wrong while making the API request', 'error'); // optional fallback toast
    return null;
  }
};

export const getCountryMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `http://192.168.6.45:6969/api/countryMaster/getMoveRec?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const saveCountryMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(
      `http://192.168.6.45:6969/api/countryMaster/saveRecord`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const deleteCountryMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(
      `http://192.168.6.45:6969/api/countryMaster/deleteRecord?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const getAllCountryMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`http://192.168.6.45:6969/api/countryMaster/find`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getCurrencyCountryMaster = (config = {}) =>
  handleRequest(
    axios.get(`http://192.168.6.45:6969/api/countryMaster/getTxtCurrency`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

// state master

export const getStateMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `http://192.168.6.45:6969/api/stateMaster/getMoveRec?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const saveStateMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`http://192.168.6.45:6969/api/stateMaster/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const deleteStateMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(
      `http://192.168.6.45:6969/api/stateMaster/deleteRecord?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const getAllStateMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`http://192.168.6.45:6969/api/stateMaster/find`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

//currency Master

export const getCurrencyMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `http://192.168.6.45:6969/api/currencyMaster/getMoveRec?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const saveCurrencyMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(
      `http://192.168.6.45:6969/api/currencyMaster/saveRecord`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const deleteCurrencyMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(
      `http://192.168.6.45:6969/api/currencyMaster/deleteRecord?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const getAllCurrencyMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`http://192.168.6.45:6969/api/currencyMaster/find`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getModifyReason = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}modify-reason/get-by-id?code=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const saveModifyReason = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}modify-reason/create-or-update`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

// export const updateModifyReason = (selectedRow, payload, config = {}) =>
//   handleRequest(
//     axios.put(`${ApiUrl}template-group/update?code=${selectedRow}`, payload, {
//       headers: {
//         'Content-Type': 'application/json',
//         ...config.headers, // Merge token and authKey
//       },
//     }),
//     true
//   );

export const deleteModifyReason = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(`${ApiUrl}modify-reason/delete-by-id?code=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getAllModifyReason = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}modify-reason/all`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

//file TYpe master

export const getAllFileTypeMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}filetypes/all`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getFileTypeMaster = (selectedRow, deafult, config = {}) =>
  handleRequest(
    axios.get(
      `${ApiUrl}filetypes/byRuleCode?ruleCode=${selectedRow}&isDefault=${deafult}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const deleteFileTypeMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(`${ApiUrl}filetypes/delete?ruleCode=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const saveFileTypeMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}filetypes/insertOrUpdate`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

//Gst Structure
export const saveLocationApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/saveLocation`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getLocationsApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/getTxtHLocation`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const getGstTypeApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/getTxtHGstType`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getHeadApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/getTxtHGstHead`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getUnitApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/getTxtHUnit`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getPurchaseApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/getTxtHAccount`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getInputApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/getTxtHAccount`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getOutputApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/getTxtHAccount`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getRcmApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/getTxtHAccount`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getRcmCApi = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/getTxtHAccount`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const saveGstStructure = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}gsts/saveGstsStructure`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const getAllGstStructure = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}gsts/getFind`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};
export const getSingleGstStructure = (selectedRow, config = {}) => {
  const encodedKey = encodeURIComponent(selectedRow);
  return handleRequest(
    axios.get(`${ApiUrl}gsts/moveRec?key=${encodedKey}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};
export const deleteGstStructure = (selectedRow, config = {}) => {
  const encodedKey = encodeURIComponent(selectedRow);
  return handleRequest(
    axios.delete(`${ApiUrl}gsts/delete?key=${encodedKey}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getRecType = (config = {}) => {
  //  // console.log('configggg', config);
  return handleRequest(
    axios.get(`http://192.168.6.45:2022/api/paymentReceive/receiptType`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};

export const getOutletType = (payload, config = {}) => {
  return handleRequest(
    axios.post(
      `http://192.168.6.45:2022/api/paymentReceive/getOutletList`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    ),
    true
  );
};

export const getCusType = (config = {}) => {
  return handleRequest(
    axios.get(`http://192.168.6.45:2022/api/paymentReceive/customerType`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};
export const getAllPosSearchBill = async (payload, config = {}) => {
  return handleRequest(
    axios.post(
      `http://192.168.6.45:2022/api/paymentReceive/searchBills?wlpCode=1000100000000000019&outletCode=1000100000000000046`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
};
//localhost:2022/api/paymentReceive/find?siteCode=1&vPrefix=25

export const getFind = async (payload, config = {}) => {
  return handleRequest(
    axios.post(
      `http://192.168.6.45:2022/api/paymentReceive/find?siteCode=1&vPrefix=25`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
};

export const getWlpCodeMob = (mobileNo, config = {}) => {
  return handleRequest(
    axios.get(
      `http://192.168.6.45:2022/api/paymentReceive/getWlpCode?mobileNo=${mobileNo}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    ),
    true
  );
};

//Designation Master

export const getDesignationMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `http://192.168.6.45:6969/api/designationMaster/getMoveRec?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const saveDesignationMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(
      `http://192.168.6.45:6969/api/designationMaster/saveRecord`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const deleteDesignationMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(
      `http://192.168.6.45:6969/api/designationMaster/deleteRecord?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const getAllDesignationMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(
      `http://192.168.6.45:6969/api/designationMaster/getFind`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
};

//Department Master

export const getDepartmentMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `http://192.168.6.45:6969/api/departmentMaster/getMoveRec?subCode=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const saveDepartmentMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(
      `http://192.168.6.45:6969/api/departmentMaster/saveRecord`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const deleteDepartmentMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(
      `http://192.168.6.45:6969/api/departmentMaster/deleteRecord?subCode=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const getAllDepartmentMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`http://192.168.6.45:6969/api/departmentMaster/find`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

//Shift Master

export const getShiftMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `http://192.168.6.45:6969/api/shiftMaster/getMoveRec?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const saveShiftMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`http://192.168.6.45:6969/api/shiftMaster/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const deleteShiftMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(
      `http://192.168.6.45:6969/api/shiftMaster/deleteRecord?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const getAllShiftMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`http://192.168.6.45:6969/api/shiftMaster/find`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

//Attendence Status Master

export const getAttendenceStatusMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `http://192.168.6.45:6969/api/attendance/getMoveRec?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const saveAttendenceStatusMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`http://192.168.6.45:6969/api/attendance/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const deleteAttendenceStatusMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(
      `http://192.168.6.45:6969/api/attendance/deleteRecode?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const getAllAttendenceStatusMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`http://192.168.6.45:6969/api/attendance/getFind`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getTypeAttendenceStatusMaster = (config = {}) =>
  handleRequest(
    axios.get(`http://192.168.6.45:6969/api/attendance/getTxtHAttendanceType`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const getLNAttendenceStatusMaster = (config = {}) =>
  handleRequest(
    axios.get(`http://192.168.6.45:6969/api/attendance/getTxtHLeaveNature`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
