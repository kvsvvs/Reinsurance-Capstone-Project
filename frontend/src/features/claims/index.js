// src/features/claims/index.js
"use strict";

export { default as ClaimsListPage } from "./pages/ClaimsListPage";
export { default as ClaimDetailsPage } from "./pages/ClaimDetailsPage";

export { default as ClaimsTable } from "./components/ClaimsTable";
export { default as ClaimStatusTimeline } from "./components/ClaimStatusTimeline";
export { default as ClaimActionPanel } from "./components/ClaimActionPanel";
export { default as ClaimNotes } from "./components/ClaimNotes";
export { default as ClaimDocuments } from "./components/ClaimDocuments";
export { default as ClaimCreateModal } from "./components/ClaimCreateModal";

export { default as useClaims } from "./hooks/useClaims";
export { default as useClaimDetails } from "./hooks/useClaimDetails";
export { default as useSubmitClaim } from "./hooks/useSubmitClaim";
export { default as useReviewClaim } from "./hooks/useReviewClaim";
export { default as useApproveClaim } from "./hooks/useApproveClaim";
export { default as useRejectClaim } from "./hooks/useRejectClaim";
export { default as useSettleClaim } from "./hooks/useSettleClaim";

export * from "./claims.schemas";
