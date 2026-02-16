// src/features/reinsurance/index.js
"use strict";

export { default as RiskAllocationPage } from "./pages/RiskAllocationPage";
export { default as ReinsurerExposurePage } from "./pages/ReinsurerExposurePage";

export { default as RiskAllocationView } from "./components/RiskAllocationView";
export { default as AllocationTable } from "./components/AllocationTable";
export { default as AllocationSummary } from "./components/AllocationSummary";
export { default as AllocationValidation } from "./components/AllocationValidation";
export { default as ReinsurerExposureTable } from "./components/ReinsurerExposureTable";

export { default as usePolicyAllocation } from "./hooks/usePolicyAllocation";
export { default as useCalculateAllocations } from "./hooks/useCalculateAllocations";
export { default as useRecalculatePolicy } from "./hooks/useRecalculatePolicy";
export { default as useReinsurerExposure } from "./hooks/useReinsurerExposure";
