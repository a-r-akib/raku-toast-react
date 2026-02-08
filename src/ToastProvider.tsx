"use client";

import React, { useEffect, useState } from "react";
import { toastStore, Toast } from "./toast-store";
import { CheckCircle, XCircle, Info, X } from "lucide-react";
import "./toast.css";

export const ToastProvider = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => toastStore.subscribe(setToasts), []);

  const icons = {
    success: <CheckCircle size={22} className="text-white" />,
    error: <XCircle size={22} className="text-white" />,
    info: <Info size={22} className="text-white" />,
  };

  return (
    <div className="fixed top-1/2 -translate-y-1/2 right-4 z-50 w-60 sm:w-72 pointer-events-none">
      <div className="relative h-[600px]">
        {toasts.map((t, index) => {
          const offset = index * 78;
          const scale = 1 - index * 0.03;
          const opacity = 1 - index * 0.12;

          return (
            <div
              key={t.id}
              style={{
                transform: `translateY(${offset}px) scale(${scale})`,
                opacity,
                zIndex: 100 - index,
                pointerEvents: "auto",
                transition:
                  "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease-out",
              }}
              className="toast-item absolute top-0 right-0 w-full flex items-start gap-3 sm:gap-4 px-4 py-3 sm:px-5 sm:py-4 rounded-2xl sm:rounded-lg shadow-2xl backdrop-blur-lg hover:scale-[1.02]"
              onMouseEnter={() => toastStore.pause(t.id)}
              onMouseLeave={() => toastStore.resume(t.id)}
            >
              {/* Background */}
              <div
                className={`absolute inset-0 rounded-2xl sm:rounded-lg opacity-90 blur-sm shadow-lg ${
                  t.type === "success"
                    ? "bg-gradient-to-r from-purple-500 to-indigo-500"
                    : t.type === "error"
                      ? "bg-gradient-to-r from-pink-500 to-rose-500"
                      : "bg-gradient-to-r from-indigo-500 to-purple-600"
                }`}
              />

              {/* Content */}
              <div className="relative flex w-full gap-3 sm:gap-4">
                <div className="mt-1">{icons[t.type]}</div>

                <div className="flex-1">
                  <p className="text-sm sm:text-base font-bold text-white drop-shadow-md">
                    {t.type.toUpperCase()}
                  </p>
                  <p className="text-xs sm:text-sm text-white/90 leading-snug drop-shadow">
                    {t.message}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-2 sm:mt-3 h-1 sm:h-2 w-full rounded-full bg-white/20 overflow-hidden">
                    <div
                      className={`toast-progress ${
                        t.type === "success"
                          ? "toast-success"
                          : t.type === "error"
                            ? "toast-error"
                            : "toast-info"
                      } ${t._animate ? "animate-progress" : ""}`}
                      style={{
                        animationDuration: `${t._remaining ?? t.duration ?? 3000}ms`,
                        animationPlayState: t._paused ? "paused" : "running",
                      }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => toastStore.remove(t.id)}
                  className="text-white transition p-1 sm:p-2 rounded-lg hover:bg-white/20 cursor-pointer"
                >
                  <X size={18} className="sm:text-[20px]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
