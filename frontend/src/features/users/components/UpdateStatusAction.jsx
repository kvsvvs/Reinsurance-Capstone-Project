// src/features/users/components/UpdateStatusAction.jsx
"use strict";

import React from "react";
import { Button } from "antd";
import useConfirmDialog from "../../../shared/components/ConfirmDialog/useConfirmDialog";
import useUpdateUserStatus from "../hooks/useUpdateUserStatus";

export default function UpdateStatusAction({
  userId,
  username,
  currentStatus,
}) {
  const confirm = useConfirmDialog();
  const updateStatus = useUpdateUserStatus();

  const nextStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
  const isDeactivate = nextStatus === "INACTIVE";

  return (
    <Button
      size="small"
      danger={isDeactivate}
      loading={updateStatus.isPending}
      onClick={() => {
        confirm({
          title: `${isDeactivate ? "Deactivate" : "Activate"} user?`,
          message: `User: ${username}`,
          description: isDeactivate
            ? "This user will immediately lose access to the system."
            : "This user will regain access to the system.",
          danger: isDeactivate,
          onConfirm: async () => {
            await updateStatus.mutateAsync({ userId, status: nextStatus });
          },
        });
      }}
    >
      {isDeactivate ? "Deactivate" : "Activate"}
    </Button>
  );
}
