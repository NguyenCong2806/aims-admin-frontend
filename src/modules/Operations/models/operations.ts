export type NotificationType = "disk" | "ram" | "alert" | "security" | "system";
export type NotificationCategory = "MONITORING" | "SECURITY" | "SYSTEM";

export interface SystemNotification {
  id: string | number;
  title: string;
  content: string;
  type: NotificationType;
  category: NotificationCategory;
  referenceModule?: string;
  referenceId?: string;
  actionUrl?: string;
  isRead?: boolean;
  readAt?: string | null;
  readBy?: string | null;
  createdAt?: string;

  // Compatibility aliases
  reference_module?: string;
  reference_id?: string;
  action_url?: string;
  is_read?: boolean;
  read_at?: string | null;
  read_by?: string | null;
  created_at?: string;
}

export interface NotificationPaginationParams {
  page?: number;
  pagesize?: number;
  type?: string;
  isRead?: boolean;
  search?: string;
}

export interface PaginatedNotificationsData {
  totalCount: number;
  unreadCount: number;
  items: SystemNotification[];
}

export interface NotificationApiResponse {
  data: PaginatedNotificationsData;
  isSuccess: boolean;
  message?: string;
  statusCode?: number;
  errors?: unknown;
}

export interface MarkReadApiResponse {
  data: boolean;
  isSuccess: boolean;
  message?: string;
  statusCode?: number;
  errors?: unknown;
}

export function normalizeNotification(item: any): SystemNotification {
  const isRead = item.isRead ?? item.is_read ?? false;
  const refModule = item.referenceModule || item.reference_module;
  const refId = item.referenceId || item.reference_id;
  const actUrl = item.actionUrl || item.action_url || item.link || "/giam-sat-may-tram";
  const readAt = item.readAt || item.read_at;
  const readBy = item.readBy || item.read_by;
  const createdAt = item.createdAt || item.created_at || item.timestamp || new Date().toISOString();

  return {
    id: item.id,
    title: item.title,
    content: item.content || item.message || "",
    type: (item.type || "alert") as NotificationType,
    category: (item.category || "MONITORING") as NotificationCategory,
    referenceModule: refModule,
    referenceId: refId,
    actionUrl: actUrl,
    isRead,
    readAt,
    readBy,
    createdAt,
    // Aliases
    reference_module: refModule,
    reference_id: refId,
    action_url: actUrl,
    is_read: isRead,
    read_at: readAt,
    read_by: readBy,
    created_at: createdAt,
  };
}

export function formatRelativeTime(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return "";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return String(dateInput);

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 0 || diffInSeconds < 60) return "Vừa xong";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} giờ trước`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays} ngày trước`;

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export type TaskType = "RESOURCE_OVERLOAD" | "UNAUTHORIZED_APP" | "LICENSE_EXPIRY" | "AGENT_OFFLINE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export interface ActionableTask {
  id: string;
  task_code: string;
  title: string;
  description: string;
  task_type: TaskType;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string;
  urgencyLabel?: string;
  reference_module?: string;
  reference_id?: string;
  action_url: string;
  created_at: string;
  updated_at?: string;
  completed_at?: string;
  completed_by?: string;
}
