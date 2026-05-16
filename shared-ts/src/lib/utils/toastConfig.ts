import { toast, ToastOptions, TypeOptions } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

type ToastType = "success" | "error" | "info" | "warning" | "default";

/**
 * Shows a toast notification using react-toastify
 * @param type - The type of toast: success, error, info, warning, default
 * @param message - The message to display
 * @param customConfig - Optional ToastOptions to override defaults
 */
function showToast(
  type: ToastType,
  message: string,
  customConfig: ToastOptions = {}
) {
  const isMobile = window.innerWidth <= 1100;

  const defaultConfig: ToastOptions = {
    position: isMobile ? "top-center" : "top-right",
    autoClose: 2000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    className: isMobile ? "small-toast" : undefined,
  };

  const config: ToastOptions = { ...defaultConfig, ...customConfig };

  switch (type) {
    case "success":
      toast.success(message, config);
      break;
    case "error":
      toast.error(message, config);
      break;
    case "info":
      toast.info(message, config);
      break;
    case "warning":
      toast.warning(message, config);
      break;
    default:
      toast(message, config);
      break;
  }
}

export default showToast;
