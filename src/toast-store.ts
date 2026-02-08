export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
  duration?: number;

  _timeout?: number;
  _startTime?: number;
  _remaining?: number;
  _animate?: boolean;
  _paused?: boolean;
}

let listeners: ((toasts: Toast[]) => void)[] = [];
let toasts: Toast[] = [];
let id = 0;

export const toastStore = {
  subscribe(fn: (toasts: Toast[]) => void) {
    listeners.push(fn);
    fn(toasts);
    return () => {
      listeners = listeners.filter((l) => l !== fn);
    };
  },

  push(message: string, type: ToastType = "info", duration: number = 3000) {
    const newToast: Toast = {
      id: ++id,
      message,
      type,
      duration,
      _remaining: duration,
      _animate: false, // start false
      _paused: false,
    };

    // Add toast immutably
    toasts = [newToast, ...toasts];
    listeners.forEach((l) => l(toasts));

    // Trigger animation on next tick
    requestAnimationFrame(() => {
      toasts = toasts.map((t) =>
        t.id === newToast.id ? { ...t, _animate: true } : t
      );
      listeners.forEach((l) => l(toasts));
    });

    // Start auto-remove timer
    newToast._startTime = Date.now();
    newToast._timeout = window.setTimeout(() => {
      toastStore.remove(newToast.id);
    }, duration);
  },

  remove(toastId: number) {
    const toast = toasts.find((t) => t.id === toastId);
    if (toast?._timeout) clearTimeout(toast._timeout);

    // Remove immutably
    toasts = toasts.filter((t) => t.id !== toastId);
    listeners.forEach((l) => l(toasts));
  },

  pause(toastId: number) {
    const toast = toasts.find((t) => t.id === toastId);
    if (!toast || !toast._timeout) return;

    clearTimeout(toast._timeout);

    const remaining =
      (toast._remaining ?? toast.duration ?? 3000) -
      (Date.now() - (toast._startTime ?? 0));

    // Update immutably
    toasts = toasts.map((t) =>
      t.id === toastId
        ? {
            ...t,
            _paused: true,
            _timeout: undefined,
            _remaining: remaining,
          }
        : t
    );

    listeners.forEach((l) => l(toasts));
  },

  resume(toastId: number) {
    const toast = toasts.find((t) => t.id === toastId);
    if (!toast || toast._timeout) return;

    const timeout = window.setTimeout(() => {
      toastStore.remove(toastId);
    }, toast._remaining ?? 3000);

    // Update immutably
    toasts = toasts.map((t) =>
      t.id === toastId
        ? {
            ...t,
            _paused: false,
            _startTime: Date.now(),
            _timeout: timeout,
          }
        : t
    );

    listeners.forEach((l) => l(toasts));
  },
};
