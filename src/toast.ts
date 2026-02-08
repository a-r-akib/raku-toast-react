import { toastStore } from "./toast-store";

export const toast = {
  success: (msg: string) => toastStore.push(msg, "success"),
  error: (msg: string) => toastStore.push(msg, "error"),
  info: (msg: string) => toastStore.push(msg, "info"),
};
