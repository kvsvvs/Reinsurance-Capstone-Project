// src/features/users/index.js
"use strict";

export { default as UsersListPage } from "./pages/UsersListPage";
export { default as RoleMatrixPage } from "./pages/RoleMatrixPage";
export { default as PermissionEditorPage } from "./pages/PermissionEditorPage";

export { default as UsersTable } from "./components/UsersTable";
export { default as CreateUserModal } from "./components/CreateUserModal";
export { default as UpdateStatusAction } from "./components/UpdateStatusAction";
export { default as UpdatePermissionsDrawer } from "./components/UpdatePermissionsDrawer";
export { default as RoleBadge } from "./components/RoleBadge";

export { default as useUsers } from "./hooks/useUsers";
export { default as useCreateUser } from "./hooks/useCreateUser";
export { default as useUpdateUserStatus } from "./hooks/useUpdateUserStatus";
export { default as useUpdateUserPermissions } from "./hooks/useUpdateUserPermissions";

export * from "./users.schemas";
