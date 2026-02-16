// src/features/users/hooks/useUsers.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { usersService } from "../../../services/usersService";
import { withPagination } from "../../../shared/utils/query";

/**
 * useUsers
 * - Server list with pagination, filters, sorting
 */

export default function useUsers(params) {
  const query = withPagination(params || {});

  return useQuery({
    queryKey: ["users", query],
    queryFn: async () => {
      const res = await usersService.list(query);
      return res.data; // expected: { items, page, limit, total }
    },
    keepPreviousData: true,
  });
}
