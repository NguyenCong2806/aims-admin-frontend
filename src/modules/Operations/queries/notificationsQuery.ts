import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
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

/**
 * Mutation đánh dấu một thông báo là đã đọc
 * Endpoint: PUT /api/v1/notifications/{id}/read
 * Tự động cập nhật cache unreadCount và danh sách thông báo
 */
export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => notificationService.markAsRead(id),
    onMutate: async (id: string | number) => {
      // Hủy các truy vấn đang thực hiện để tránh race condition
      await queryClient.cancelQueries({ queryKey: notificationKeys.all });

      // Optimistic update cho unreadCount
      queryClient.setQueryData<number>(notificationKeys.unreadCount(), (old) => {
        if (typeof old === "number" && old > 0) return old - 1;
        return old;
      });

      // Optimistic update cho danh sách notifications
      queryClient.setQueriesData<PaginatedNotificationsData>(
        { queryKey: notificationKeys.lists() },
        (old) => {
          if (!old || !old.items) return old;
          return {
            ...old,
            unreadCount: Math.max(0, (old.unreadCount || 1) - 1),
            items: old.items.map((item) =>
              String(item.id) === String(id)
                ? {
                    ...item,
                    isRead: true,
                    is_read: true,
                    readAt: new Date().toISOString(),
                    read_at: new Date().toISOString(),
                  }
                : item
            ),
          };
        }
      );
    },
    onSuccess: () => {
      // Đồng bộ lại với backend
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
    onError: (error, id) => {
      console.error(`Lỗi khi gọi API đánh dấu đã đọc thông báo ${id}:`, error);
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

/**
 * Mutation đánh dấu tất cả thông báo là đã đọc
 * Endpoint: PUT /api/v1/notifications/read-all
 * Tự động reset unreadCount về 0 và cập nhật tất cả items thành isRead = true
 */
export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.all });

      // Optimistic update: unreadCount = 0
      queryClient.setQueryData<number>(notificationKeys.unreadCount(), 0);

      // Optimistic update: tất cả items trong danh sách đều đã đọc
      queryClient.setQueriesData<PaginatedNotificationsData>(
        { queryKey: notificationKeys.lists() },
        (old) => {
          if (!old || !old.items) return old;
          return {
            ...old,
            unreadCount: 0,
            items: old.items.map((item) => ({
              ...item,
              isRead: true,
              is_read: true,
              readAt: new Date().toISOString(),
              read_at: new Date().toISOString(),
            })),
          };
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
    onError: (error) => {
      console.error("Lỗi khi gọi API đánh dấu tất cả thông báo là đã đọc:", error);
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
