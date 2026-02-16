// src/app/App.jsx
"use strict";

import React from "react";
import { BrowserRouter } from "react-router-dom";
import AppProviders from "./AppProviders";
import AppRoutes from "../routes/AppRoutes";

/**
 * App
 * - Root composition:
 *   Providers + Router + Routes
 */

export default function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </BrowserRouter>
  );
}
