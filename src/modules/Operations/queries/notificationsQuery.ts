import { useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationService } from "../services/notificationService";

export const notificationKeys = {
  all: ["notifications"] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
};

export function useNotificationUnreadCount(options?: { enabled?: boolean; fallbackCount?: number }) {
  const fallback = options?.fallbackCount ?? 0;

  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: async () => {
      try {
        return await notificationService.getUnreadCount();
      } catch {
        // Fallback số lượng nếu API chưa sẵn sàng hoặc lỗi kết nối
        return fallback;
      }
    },
    staleTime: 1000 * 15, // 15 giây
    refetchInterval: 1000 * 30, // Polling tự động làm mới mỗi 30 giây
    refetchOnWindowFocus: true,
    enabled: options?.enabled ?? true,
    placeholderData: fallback,
  });
}

export function useInvalidateNotificationCount() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
  };
}
