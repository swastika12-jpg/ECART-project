"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  toasts: Toast[];
  showToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: ToastType = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      {/* Toast container overlay */}
      <div
        style={{
          position: "fixed",
          bottom: "2rem",
          right: "2rem",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
          pointerEvents: "none",
        }}
      >
        {toasts.map((toast) => {
          let borderCol = "rgba(255, 255, 255, 0.2)";
          let icon = "🔔";
          if (toast.type === "success") {
            borderCol = "#10b981";
            icon = "✅";
          } else if (toast.type === "error") {
            borderCol = "#ef4444";
            icon = "❌";
          } else if (toast.type === "info") {
            borderCol = "#3b82f6";
            icon = "ℹ️";
          }

          return (
            <div
              key={toast.id}
              className="glass"
              style={{
                pointerEvents: "auto",
                padding: "1rem 1.5rem",
                borderRadius: "12px",
                borderLeft: `4px solid ${borderCol}`,
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                color: "#fff",
                fontSize: "0.95rem",
                minWidth: "280px",
                maxWidth: "400px",
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
                animation: "slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
              }}
            >
              <span style={{ fontSize: "1.2rem" }}>{icon}</span>
              <div style={{ flex: 1, fontWeight: 500 }}>{toast.message}</div>
              <button
                onClick={() => removeToast(toast.id)}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(255, 255, 255, 0.4)",
                  fontSize: "1.1rem",
                  cursor: "pointer",
                  marginLeft: "0.5rem",
                  padding: "0.2rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "color 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "rgba(255, 255, 255, 0.4)")
                }
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
