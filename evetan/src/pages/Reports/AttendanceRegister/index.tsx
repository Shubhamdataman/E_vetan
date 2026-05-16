import { Provider } from "react-redux";
import attendanceRegisterStore from "./store";
import AttendanceRegisterInner from "./AttendanceRegisterInner";

const AttendanceRegister = () => {
  return (
    <Provider store={attendanceRegisterStore}>
      <AttendanceRegisterInner />
    </Provider>
  );
};

export default AttendanceRegister;