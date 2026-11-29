import { api } from "../../../library/axios";
import { API_ENDPOINTS } from "../../../common/ApiEndpoints";
import {
  NotificationPaginationParams,
  PaginatedNotificationsData,
  NotificationApiResponse,
  MarkReadApiResponse,
  normalizeNotification,
} from "../models/operations";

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
   * Lấy danh sách thông báo có phân trang từ API Backend
   * Endpoint: GET /api/v1/notifications?page=1&pagesize=10
   * Response mẫu: { data: { totalCount: 44, unreadCount: 44, items: [...] }, isSuccess: true, ... }
   */
  async getNotifications(
    params?: NotificationPaginationParams
  ): Promise<PaginatedNotificationsData> {
    try {
      const response = await api.get<NotificationApiResponse>(
        API_ENDPOINTS.NOTIFICATIONS.BASE,
        {
          params: {
            page: params?.page ?? 1,
            pagesize: params?.pagesize ?? 10,
            ...(params?.type ? { type: params.type } : {}),
            ...(params?.isRead !== undefined ? { isRead: params.isRead } : {}),
            ...(params?.search ? { search: params.search } : {}),
          },
        }
      );

      const res = response.data;
      if (res && res.data && Array.isArray(res.data.items)) {
        return {
          totalCount: res.data.totalCount ?? res.data.items.length,
          unreadCount: res.data.unreadCount ?? 0,
          items: res.data.items.map(normalizeNotification),
        };
      }

      // Cấu trúc fallback nếu backend trả về dạng khác
      if (Array.isArray(res)) {
        return {
          totalCount: res.length,
          unreadCount: res.filter((n: any) => !n.isRead && !n.is_read).length,
          items: res.map(normalizeNotification),
        };
      }

      return { totalCount: 0, unreadCount: 0, items: [] };
    } catch (error) {
      console.warn("Lỗi khi tải danh sách thông báo từ API (sử dụng fallback):", error);
      throw error;
    }
  },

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

  /**
   * Đánh dấu đã đọc một thông báo
   * Endpoint: PUT /api/v1/notifications/{id}/read
   * Response mẫu: { data: true, isSuccess: true, message: "Đã đánh dấu thông báo là đã đọc.", statusCode: 200, errors: null }
   */
  async markAsRead(id: string | number): Promise<MarkReadApiResponse> {
    try {
      const endpoint = typeof API_ENDPOINTS.NOTIFICATIONS.READ === "function"
        ? API_ENDPOINTS.NOTIFICATIONS.READ(id)
        : `/notifications/${id}/read`;
      const response = await api.put<MarkReadApiResponse>(endpoint);
      return response.data;
    } catch (error) {
      console.error(`Lỗi khi đánh dấu thông báo ${id} là đã đọc:`, error);
      throw error;
    }
  },

  /**
   * Đánh dấu tất cả thông báo là đã đọc
   * Endpoint: PUT /api/v1/notifications/read-all
   * Response mẫu: { data: true, isSuccess: true, message: "Tất cả thông báo đã được đánh dấu đã đọc.", statusCode: 200, errors: null }
   */
  async markAllAsRead(): Promise<MarkReadApiResponse> {
    try {
      const response = await api.put<MarkReadApiResponse>(
        API_ENDPOINTS.NOTIFICATIONS.READ_ALL
      );
      return response.data;
    } catch (error) {
      console.error("Lỗi khi đánh dấu tất cả thông báo là đã đọc:", error);
      throw error;
    }
  },
};
