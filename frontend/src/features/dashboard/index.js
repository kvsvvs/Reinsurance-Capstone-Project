// src/features/dashboard/index.js
"use strict";

export { default as DashboardPage } from "./pages/DashboardPage";

export { default as ExposureByLobChart } from "./components/ExposureByLobChart";
export { default as ClaimsRatioKpi } from "./components/ClaimsRatioKpi";
export { default as ReinsurerDistributionChart } from "./components/ReinsurerDistributionChart";
export { default as LossRatioTrendChart } from "./components/LossRatioTrendChart";
export { default as DashboardFiltersBar } from "./components/DashboardFiltersBar";

export { default as useExposureByLob } from "./hooks/useExposureByLob";
export { default as useClaimsRatio } from "./hooks/useClaimsRatio";
export { default as useReinsurerDistribution } from "./hooks/useReinsurerDistribution";
export { default as useLossRatioTrend } from "./hooks/useLossRatioTrend";
