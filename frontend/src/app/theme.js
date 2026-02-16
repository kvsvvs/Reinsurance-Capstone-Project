// src/app/theme.js
"use strict";

/**
 * Ant Design Theme Tokens
 * Keep it enterprise: subtle surfaces, clear primary.
 */

export const antdTheme = {
  token: {
    colorPrimary: "#1677ff",
    borderRadius: 10,
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji","Segoe UI Emoji"',
    colorBgLayout: "#f5f7fb",
    colorBgContainer: "#ffffff",
    colorBorderSecondary: "rgba(0,0,0,0.06)",
  },
  components: {
    Layout: {
      headerBg: "#ffffff",
      bodyBg: "#f5f7fb",
      siderBg: "#ffffff",
    },
    Menu: {
      itemBorderRadius: 10,
      itemHeight: 42,
      subMenuItemBorderRadius: 10,
    },
    Card: {
      borderRadiusLG: 12,
    },
    Table: {
      borderRadius: 12,
      headerBg: "rgba(0,0,0,0.02)",
    },
    Button: {
      borderRadius: 10,
      controlHeight: 40,
    },
    Input: {
      controlHeight: 40,
    },
    Select: {
      controlHeight: 40,
    },
  },
};
