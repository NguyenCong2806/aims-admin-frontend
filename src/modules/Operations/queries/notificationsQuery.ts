import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { notificationService } from "../services/notificationService";
import { NotificationPaginationParams, PaginatedNotificationsData } from "../models/operations";

export const notificationKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationKeys.all, "list"] as const,
  list: (params?: NotificationPaginationParams) => [...notificationKeys.lists(), params] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
};

export function useNotificationsQuery(params?: NotificationPaginationParams) {
  return useQuery<PaginatedNotificationsData>({
    queryKey: notificationKeys.list(params),
    queryFn: () => notificationService.getNotifications(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 15, // 15 giây
    refetchInterval: 1000 * 30, // Tự động làm mới mỗi 30 giây
    refetchOnWindowFocus: true,
  });
}

export function useNotificationUnreadCount(options?: { enabled?: boolean; fallbackCount?: number }) {
  const fallback = options?.fallbackCount ?? 0;

  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: async () => {
      try {
        return await notificationService.getUnreadCount();
      } catch {
        return fallback;
      }
    },
    staleTime: 1000 * 15,
    refetchInterval: 1000 * 30,
    refetchOnWindowFocus: true,
    enabled: options?.enabled ?? true,
    placeholderData: fallback,
  });
}

export function useInvalidateNotifications() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: notificationKeys.all });
  };
}
