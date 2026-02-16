// src/layout/ErrorBoundary/ErrorBoundary.jsx
"use strict";

import React from "react";

/**
 * ErrorBoundary
 * - Catches render-time errors (not API errors)
 * - Use ApiErrorFallback for consistent UX
 */

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("UI ErrorBoundary caught an error", error, info);
  }

  render() {
    const { hasError, error } = this.state;
    const Fallback = this.props.fallback;

    if (hasError) {
      if (Fallback) return Fallback;
      return (
        <div style={{ padding: 16 }}>
          <h3>Something went wrong.</h3>
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {String(error?.message || error)}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}
