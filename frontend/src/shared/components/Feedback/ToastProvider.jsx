// src/shared/components/Feedback/ToastProvider.jsx
"use strict";

import React, { createContext, useCallback, useMemo } from "react";
import { App } from "antd";

/**
 * ToastProvider
 * - Wraps AntD App message/notification APIs
 * - Provides a stable API for the rest of the app:
 *   toast.success(...)
 *   toast.error(...)
 *   toast.apiError(error, { title })
 *
 * NOTE: AntD requires <App> somewhere in tree.
 * In your structure, AppProviders likely already wraps with <App>.
 * Still safe to include here if you want ToastProvider to be a "single import".
 */

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const { message, notification } = App.useApp();

  const apiError = useCallback(
    (err, opts = {}) => {
      const title = opts.title || "Request failed";
      const description = buildErrorDescription(err);
      const requestId = err?.requestId;

      notification.error({
        message: title,
        description: (
          <div style={{ display: "grid", gap: 6 }}>
            <div>{description}</div>
            {requestId ? (
              <div style={{ opacity: 0.75 }}>
                Request ID: <code>{requestId}</code>
              </div>
            ) : null}
          </div>
        ),
        placement: "topRight",
        duration: 6,
      });
    },
    [notification],
  );

  const value = useMemo(() => {
    return {
      success: (content, opts) =>
        message.success({ content, duration: 2, ...opts }),
      info: (content, opts) => message.info({ content, duration: 2, ...opts }),
      warning: (content, opts) =>
        message.warning({ content, duration: 3, ...opts }),
      error: (content, opts) =>
        message.error({ content, duration: 4, ...opts }),

      notifySuccess: (title, description, opts) =>
        notification.success({
          message: title,
          description,
          placement: "topRight",
          duration: 4,
          ...opts,
        }),

      notifyInfo: (title, description, opts) =>
        notification.info({
          message: title,
          description,
          placement: "topRight",
          duration: 4,
          ...opts,
        }),

      notifyWarning: (title, description, opts) =>
        notification.warning({
          message: title,
          description,
          placement: "topRight",
          duration: 5,
          ...opts,
        }),

      notifyError: (title, description, opts) =>
        notification.error({
          message: title,
          description,
          placement: "topRight",
          duration: 6,
          ...opts,
        }),

      apiError,
    };
  }, [message, notification, apiError]);

  return (
    <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider />");
  return ctx;
}

function buildErrorDescription(err) {
  if (!err) return "Unknown error";
  if (typeof err === "string") return err;
  if (err?.message) return err.message;
  return "Request failed";
}
