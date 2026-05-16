// OnSave.js
import {
  getUnixTimestamp,
  // useAuthContext,
  convertDateToUnixTimestamp,
  showToast,
} from '@dataman-erp/shared';
import { useAuthContext } from '@dataman-erp/shared-ts';
import { saveEmployeeMaster } from '../../../services/employeeMasterApis/api';
import { useDispatch } from 'react-redux';
import {
  clearAllValidation,
  resetEmployeeData,
  resetSalaryStructureData,
} from '@dataman-erp/redux_states';
export const useOnSave = (
  employeeData,
  details1Data,
  employeeLeaveStructureDTO,
  salaryStructureData,

  modifyData
) => {
  const dispatch = useDispatch();
  const { selectedSite, token } = useAuthContext();

  // Helper function to transform leave structure data
  const transformLeaveStructureData = (leaveData) => {
    if (!leaveData || !Array.isArray(leaveData) || leaveData.length === 0) {
      return [];
    }

    return leaveData.map((item) => ({
      leaveNatureCode: item.leaveNatureCode?.toString() || '',
      leaveNatureName: item.leaveNatureName || '',
      openingCount: parseFloat(item.openingCount) || 0,
      currentCount: parseFloat(item.currentCount) || 0,
      leaveCount: parseFloat(item.leaveCount) || 0,
      subCode: item.subCode || null,
      vSNo: item.vSNo || null,
    }));
  };
  const transformData = (
    data,
    details1Data,
    employeeLeaveStructureDTO,
    salaryStructureData,
    modifyData
  ) => {
    const transformedLeaveStructure = transformLeaveStructureData(
      employeeLeaveStructureDTO
    );
    return {
      sgslSiteCode: data?.sgslSiteCode?.code || selectedSite?.code || '',
      subCode: data?.subCode || null,
      name: data?.name || null,
      manualCode: data?.manualCode || null,
      biometricCode: data?.biometricCode || null,
      add1: data?.address || null,
      add2: data?.address2 || null,
      filterNature: data?.filterNature,
      cityCode: data?.city?.citycode || null,
      cityName: data?.city?.cityname || null,
      countryCode: data?.country?.code || null,
      countryName: data?.country?.name || null,
      pin: data?.pinCode || null,
      phone: data?.phoneNo || null,
      mobile: data?.mobileNo || null,
      remark: data?.remark || null,
      pan: data?.pan || null,
      email: data?.email || null,
      zone: data?.zone || null,
      displayName: data?.displayName || null,
      initialName: data?.salutation?.name || null,
      initialCode: data?.salutation?.code || null,
      preparedBy: data?.user || 'admin',
      preparedDt: getUnixTimestamp(),
      // preparedByIP: '' || null,
      // ifscCode: bankData?.ifsc || null,
      isActive: data?.isActive,
      aadhaarNo: data?.aadhaarNo || null,
      //SubGroup2
      genderCode: data?.gender?.code || null,
      genderName: data?.gender?.name || null,
      maritalStatusCode: data?.maritalStatus?.code || null,
      maritalStatusName: data?.maritalStatus?.name || null,
      religionCode: data?.religion?.code || null,
      religionName: data?.religion?.name || null,
      bloodGroupCode: data?.bloodGroup?.code || null,
      bloodGroupName: data?.bloodGroup?.name || null,
      spouseName: data?.spouse,
      fatherName: data?.fatherName,
      departmentCode: data?.department?.code || null,
      departmentName: data?.department?.name || null,
      vDate: getUnixTimestamp(),
      designationCode: data?.designation?.code || null,
      designationName: data?.designation?.name || null,
      pfAcNo: data?.pfAcNo || null,
      dateOfJoining: convertDateToUnixTimestamp(data?.joiningDt) || null,
      dateOfAnniversary:
        convertDateToUnixTimestamp(data?.anniversaryDt) || null,
      tempAdd1: data?.tempAddress || null,
      tempAdd2: data?.tempAddress2 || null,
      tempCityCode: data?.tempCity?.citycode || null,
      tempCityName: data?.tempCity?.cityname || null,
      tempCountryCode: data?.tempCountry?.code || null,
      tempCountryName: data?.tempCountry?.name || null,
      tempPinCode: data?.tempPincode || null,
      licenseNo: data?.licenseNo || null,
      licenseExpiry: convertDateToUnixTimestamp(data?.licenseExpiryDt) || null,
      qualification: data?.qualification || null,
      passportNo: data?.passportNo || null,
      pissueDate: convertDateToUnixTimestamp(data?.passportIssueDt) || null,
      pexpDate: convertDateToUnixTimestamp(data?.passportExpiryDt) || null,
      pissuePlace: data?.passportIssuePlace || null,
      dateOfBirth: convertDateToUnixTimestamp(data?.dateOfBirth) || null,
      employeeTypeName: data?.employeeType?.name || null,
      employeeTypeCode: data?.employeeType?.code || null,
      shiftName: data?.shift?.name || null,
      shiftCode: data?.shift?.code || null,
      jobTypeCode: data?.jobType?.code || null,
      jobTypeName: data?.jobType?.name || null,
      isWeeklyRest: details1Data?.isWeekRest,
      weekRestDayName: details1Data?.offDay?.name || null,
      weekRestDayCode: details1Data?.offDay?.code || null,
      isDailyBasis: data?.isDailyWages,
      salaryPayModeCode: details1Data?.salaryPaymentMode?.code || null,
      salaryPayModeName: details1Data?.salaryPaymentMode?.name || null,
      esiCode: details1Data?.esiCode || null,
      isPresentStatus: details1Data?.isPresentStatus,
      isOutTime: data?.isOutTime,
      isOt: details1Data?.isOtApplicable,
      uan: details1Data?.uan || null,
      resignationDate: convertDateToUnixTimestamp(data?.resignationDt) || null,
      resignReason: data?.resignReason || null,
      leftTypeCode: data?.reason?.code || null,
      leftTypeName: data?.reason?.name || null,
      isApplyPfLimit: details1Data?.applyPfLimit,
      isPension: details1Data?.applyPension,
      employeeSalaryStructureDTO: {
        perDayWages: data?.perDaySalary || null,
        agp: salaryStructureData?.agp || null,
        basicDaMerger: salaryStructureData?.basicDaMergerAmt || null,
        basicDaMergerper: salaryStructureData?.basicDaMerger,
        effectiveBasic: salaryStructureData?.effectiveBasic || null,
        basicPay: salaryStructureData?.currentBasic || null,
        daPer: salaryStructureData?.daPer || null,
        daAmt: salaryStructureData?.daAmt || null,
        hraPer: salaryStructureData?.hraPer || null,
        hraPerOn: salaryStructureData?.hraPerOn || null,
        hraAmt: salaryStructureData?.hraAmt || null,
        conveyanceAllowPer: salaryStructureData?.conveyanceAllowancePer || null,
        conveyanceAllowPerOn:
          salaryStructureData?.conveyanceAllowancePerOn || null,
        conveyanceAllowAmt: salaryStructureData?.conveyanceAllowanceAmt || null,
        medicalAllowPer: salaryStructureData?.medicalAllowancePer || null,
        medicalAllowPerOn: salaryStructureData?.medicalAllowancePerOn || null,
        medicalAllowAmt: salaryStructureData?.medicalAllowanceAmt || null,
        educationAllowPer: salaryStructureData?.educationAllowancePer || null,
        educationAllowPerOn:
          salaryStructureData?.educationAllowancePerOn || null,
        educationAllowAmt: salaryStructureData?.educationAllowanceAmt || null,
        cityAllowPer: salaryStructureData?.cityAllowancePer || null,
        cityAllowPerOn: salaryStructureData?.cityAllowancePerOn || null,
        cityAllowAmt: salaryStructureData?.cityAllowanceAmt || null,
        specialAllowPer: salaryStructureData?.splAllowancePer || null,
        specialAllowPerOn: salaryStructureData?.splAllowancePerOn || null,
        specialAllowAmt: salaryStructureData?.splAllowanceAmt || null,
        dressAllowPer: salaryStructureData?.dressAllowancePer || null,
        dressAllowPerOn: salaryStructureData?.dressAllowancePerOn || null,
        dressAllowAmt: salaryStructureData?.dressAllowanceAmt || null,
        helperAllowPer: salaryStructureData?.helperAllowancePer || null,
        helperAllowPerOn: salaryStructureData?.helperAllowancePerOn || null,
        helperAllowAmt: salaryStructureData?.helperAllowanceAmt || null,
        other1AllowPer: salaryStructureData?.otherAllowance1Per || null,
        other1AllowPerOn: salaryStructureData?.otherAllowance1PerOn || null,
        other1AllowAmt: salaryStructureData?.otherAllowance1Amt || null,
        other2AllowPer: salaryStructureData?.otherAllowance2Per || null,
        other2AllowPerOn: salaryStructureData?.otherAllowance2PerOn || null,
        other2AllowAmt: salaryStructureData?.otherAllowance2Amt || null,
        other3AllowPer: salaryStructureData?.otherAllowance3Per || null,
        other3AllowPerOn: salaryStructureData?.otherAllowance3PerOn || null,
        other3AllowAmt: salaryStructureData?.otherAllowance3Amt || null,
        other4AllowPer: salaryStructureData?.otherAllowance4Per || null,
        other4AllowPerOn: salaryStructureData?.otherAllowance4PerOn || null,
        other4AllowAmt: salaryStructureData?.otherAllowance4Amt || null,
        other5AllowPer: salaryStructureData?.otherAllowance5Per || null,
        other5AllowPerOn: salaryStructureData?.otherAllowance5PerOn || null,
        other5AllowAmt: salaryStructureData?.otherAllowance5Amt || null,
        grossSalary: salaryStructureData?.grossSalary || null,
        tdsAmt: salaryStructureData?.tdsDeductionPm || null,
        isPF: details1Data?.isPfApplicable,
        // isPfApplicable: details1Data?.isPfApplicable,
        isESI: details1Data?.isEsiApplicable,
        isApplyPfLimit: details1Data?.applyPfLimit,
        isPension: details1Data?.applyPension,
        isFixPfBasic: details1Data?.isFixPfBasic,
        pfBasic: salaryStructureData?.pfBasic || null,
        other1DedAmt: salaryStructureData?.otherDeduction1 || null,
        other2DedAmt: salaryStructureData?.otherDeduction2 || null,
        isGratuity: details1Data?.isGratuity,
        isProfessionalTax: details1Data?.isprofessionalTax,
        vpfPer: salaryStructureData?.vpfPer,
      },
      empLeaveStructureDTO: transformedLeaveStructure,
      attachmentDTO: data?.attachmentDTO
        ? {
            fileLink: data?.attachmentDTO?.fileLink || null,
            fileName: data?.attachmentDTO?.fileName || null,
            ruleCode: data?.attachmentDTO?.ruleCode || null,
            isNew: data?.attachmentDTO?.isNew || 0,
            isDelete: data?.attachmentDTO?.isDelete || 0,
            fileType: data?.attachmentDTO?.fileType || null,
            sno: null,
          }
        : {},
      modifyReasonMdlDTO: data?.modifyReasonMdlDTO || {
        keyCode: '',
        keyValue: '',
        mode: '',
        remark: '',
        lstCancelReason: null,
      },
    };
  };
  const saveData = async (payload) => {
    const config = {
      headers: {
        Authorization: token,
      },
    };
    try {
      const saveResponse = await saveEmployeeMaster(payload, config);
      console.log('saveresponse', saveResponse);

      if (saveResponse?.status === 'success') {
        const firstSuccess = saveResponse?.info?.[0];

        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'Something went wrong';
        showToast('success', message);
        dispatch(clearAllValidation());
        dispatch(resetEmployeeData());
        dispatch(resetSalaryStructureData());
        return true;
      }
      if (saveResponse?.status === 'fail') {
        const firstError = saveResponse?.error?.[0];

        const message = firstError
          ? `${firstError.code} - ${firstError.description}`
          : 'Something went wrong';

        showToast('error', message);
        return false;
      }
    } catch (error) {
      console.error('error in saveEmployeeMaster', error);
    }
  };
  const handleSave = async () => {
    const payload = transformData(
      employeeData,
      details1Data,
      employeeLeaveStructureDTO,
      salaryStructureData,
      modifyData
    );
    return await saveData(payload);
  };
  return handleSave;
};
