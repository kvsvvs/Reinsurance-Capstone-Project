// src/shared/components/Feedback/toast.js
"use strict";

/**
 * toast.js
 * - Simple singleton bridge so non-React modules (services, utilities)
 *   can trigger UI toasts without tight coupling.
 *
 * You set the adapter once inside your AppProviders:
 *   import { toast } from '@/shared/components/Feedback/toast'
 *   toast.bind(useToast())
 *
 * Then anywhere:
 *   toast.success("Saved")
 *   toast.apiError(err, { title: "Create user failed" })
 */

const noop = () => {};

let adapter = {
  success: noop,
  info: noop,
  warning: noop,
  error: noop,
  notifySuccess: noop,
  notifyInfo: noop,
  notifyWarning: noop,
  notifyError: noop,
  apiError: noop,
};

export const toast = {
  bind(nextAdapter) {
    if (!nextAdapter) return;
    adapter = { ...adapter, ...nextAdapter };
  },

  success(content, opts) {
    return adapter.success(content, opts);
  },
  info(content, opts) {
    return adapter.info(content, opts);
  },
  warning(content, opts) {
    return adapter.warning(content, opts);
  },
  error(content, opts) {
    return adapter.error(content, opts);
  },

  notifySuccess(title, description, opts) {
    return adapter.notifySuccess(title, description, opts);
  },
  notifyInfo(title, description, opts) {
    return adapter.notifyInfo(title, description, opts);
  },
  notifyWarning(title, description, opts) {
    return adapter.notifyWarning(title, description, opts);
  },
  notifyError(title, description, opts) {
    return adapter.notifyError(title, description, opts);
  },

  apiError(err, opts) {
    return adapter.apiError(err, opts);
  },
};
