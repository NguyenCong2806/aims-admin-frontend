import { api } from "../../../library/axios";
import { API_ENDPOINTS } from "../../../common/ApiEndpoints";

export interface UnreadCountApiResponse {
  data?: {
    unreadCount?: number;
  } | number;
  unreadCount?: number;
  isSuccess?: boolean;
  message?: string;
  statusCode?: number;
  errors?: unknown;
}

export const notificationService = {
  /**
   * Lấy số lượng thông báo chưa đọc từ API Backend
   * Endpoint: GET /api/v1/notifications/unread-count
   * Response mẫu: { data: { unreadCount: 44 }, isSuccess: true, ... }
   */
  async getUnreadCount(): Promise<number> {
    try {
      const response = await api.get<UnreadCountApiResponse>(
        API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT
      );
      const res = response.data;

      // 1. Cấu trúc chuẩn theo backend: { data: { unreadCount: 44 }, isSuccess: true }
      if (res && typeof res === "object") {
        if ("data" in res && res.data) {
          if (typeof res.data === "object" && "unreadCount" in res.data) {
            const count = (res.data as { unreadCount?: number }).unreadCount;
            if (typeof count === "number") return count;
          }
          if (typeof res.data === "number") {
            return res.data;
          }
        }

        // 2. Cấu trúc phẳng: { unreadCount: 44 }
        if ("unreadCount" in res && typeof res.unreadCount === "number") {
          return res.unreadCount;
        }
      }

      return 0;
    } catch (error) {
      console.warn("Không thể tải số lượng thông báo chưa đọc từ API (sử dụng fallback):", error);
      throw error;
    }
  },
};
