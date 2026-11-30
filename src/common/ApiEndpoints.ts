import { ENV } from "../config/env";

/**
 * Trả về đường dẫn API đầy đủ kết hợp các biến môi trường VITE_BACKEND_TARGET và VITE_API_URL
 * Ví dụ: getFullApiUrl("/units/batch-import") -> "https://localhost:8687/api/v1/units/batch-import"
 */
export const getFullApiUrl = (endpoint: string): string => {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  if (ENV.API_URL.startsWith("http://") || ENV.API_URL.startsWith("https://")) {
    return `${ENV.API_URL}${cleanEndpoint}`;
  }
  return `${ENV.BACKEND_TARGET}${ENV.API_URL}${cleanEndpoint}`;
};

/**
 * Danh sách toàn bộ Endpoint API của hệ thống AIMS Enterprise
 * Quản lý tập trung (Single Source of Truth) để tránh magic strings và dễ bảo trì.
 */
export const API_ENDPOINTS = {
  // Xác thực & Phiên làm việc
  AUTH: {
    LOGIN: "/auth/login",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },

  // Danh mục dùng chung (Lookups)
  LOOKUPS: {
    ASSET_CATEGORIES: "/asset-categories",
    ASSET_CATEGORIES_BATCH_IMPORT: "/asset-categories/batch-import",
    ASSET_CATEGORIES_SELECT_LIST: "/asset-categories/select-list",

    ASSET_STATUSES: "/asset-status",
    ASSET_STATUSES_BATCH_IMPORT: "/asset-status/batch-import",
    ASSET_STATUSES_SELECT_LIST: "/asset-status/select-list",

    ASSET_TYPES: "/asset-types",
    ASSET_TYPES_SELECT_LIST: "/asset-types/select-list",
    ASSET_TYPES_BATCH_IMPORT: "/asset-types/batch-import",

    BRANDS: "/brands",
    BRANDS_BATCH_IMPORT: "/brands/batch-import",
    BRANDS_SELECT_LIST: "/brands/select-list",

    COST_CENTERS: "/cost-center",
    COST_CENTERS_BATCH_IMPORT: "/cost-center/batch-import",
    COST_CENTERS_SELECT_LIST: "/cost-center/select-list",

    DEPARTMENTS: "/department",
    DEPARTMENTS_BATCH_IMPORT: "/department/batch-import",
    DEPARTMENTS_SELECT_LIST: "/department/select-list",

    LICENSE_TYPES: "/license-type",
    LICENSE_TYPES_BATCH_IMPORT: "/license-type/batch-import",
    LICENSE_TYPES_SELECT_LIST: "/license-type/select-list",

    LOCATIONS: "/locations",
    LOCATIONS_BATCH_IMPORT: "/locations/batch-import",
    LOCATIONS_SELECT_LIST: "/locations/select-list",

    MAINTENANCE_TYPES: "/maintenance-type",
    MAINTENANCE_TYPES_BATCH_IMPORT: "/maintenance-type/batch-import",
    MAINTENANCE_TYPES_SELECT_LIST: "/maintenance-type/select-list",

    POSITIONS: "/positions",
    POSITIONS_BATCH_IMPORT: "/positions/batch-import",
    POSITIONS_SELECT_LIST: "/positions/select-list",

    SUPPLIERS: "/suppliers",
    SUPPLIERS_BATCH_IMPORT: "/suppliers/batch-import",
    SUPPLIERS_SELECT_LIST: "/suppliers/select-list",

    UNITS: "/units",
    UNITS_BATCH_IMPORT: "/units/batch-import",
    UNITS_SELECT_LIST: "/units/select-list",
  },

  // Thông báo & Cảnh báo (Notifications & Alerts)
  NOTIFICATIONS: {
    BASE: "/notifications",
    UNREAD_COUNT: "/notifications/unread-count",
    READ: (id: string | number) => `/notifications/${id}/read`,
    READ_ALL: "/notifications/read-all",
  },

  // Nhiệm vụ & Công việc hành động (Actionable Tasks)
  TASKS: {
    BASE: "/tasks",
    PAGED: "/tasks/paged",
    PENDING_COUNT: "/tasks/pending-count",
    UNREAD_COUNT: "/tasks/unread-count",
    COMPLETE: (id: string | number) => `/tasks/${id}/complete`,
    READ: (id: string | number) => `/tasks/${id}/read`,
    COMPLETE_ALL: "/tasks/complete-all",
    READ_ALL: "/tasks/read-all",
  },

  // Quản lý Đơn vị tính (Units
  DEVICE: {
    BASE: "/computer-audit",
    COMPUTER_AUDIT: "/computer-audits",
  },
  // Quản lý Tài nguyên số (Digital Assets)
  DIGITAL_ASSETS: {
    BASE: "/digital-assets",
    ADD: "/digital-assets/add-digital-assets",
  },

  // Quản lý Thiết bị phần cứng (Hardware Assets)
  HARDWARE: {
    BASE: "/hardware_assets",
  },

  // Quản lý Tập tin & Đính kèm (Files & Attachments)
  FILES: {
    BASE: "/files",
    UPLOAD: "/files/upload",
    UPLOAD_MULTIPLE: "/files/upload-multiple",
    DOWNLOAD: "/files/download",
    DELETE: "/files/delete",
  },

  // Quản lý Hợp đồng & Phụ lục (Contracts & Addendums)
  CONTRACTS: {
    BASE: "/contracts",
    SELECT_LIST: "/contracts/select-list",
    ADDENDUMS: "/contract_addendums",
    ADDENDUMS_SELECT_LIST: "/contract_addendums/select-list",
  },

  // Giám sát máy trạm & Phần mềm cài đặt (Monitoring)
  MONITORING: {
    WORKSTATIONS: "/workstations",
    INSTALLED_SOFTWARE: "/installed-software",
  },

  // Kế hoạch & Lịch bảo trì (Maintenance)
  MAINTENANCE: {
    PLANS: "/maintenance-plans",
    SCHEDULES: "/maintenance-schedules",
  },

  // Quản trị người dùng & Phân quyền (Users & RBAC)
  USERS: {
    BASE: "/accounts",
    PAGED_DB: "/accounts/paged-db",
    WITH_ROLES: "/accounts/with-roles",
    UPDATE_WITH_ROLES: (id: string | number) => `/accounts/${id}/with-roles`,
    LOCK: (id: string | number) => `/accounts/${id}/lock`,
    SOFT_DELETE: (id: string | number) => `/accounts/${id}/soft`,
    PASSWORD: (id: string | number) => `/accounts/${id}/password`,
    USERS_FALLBACK: "/users",
  },
  ROLES: {
    BASE: "/roles",
    PERMISSIONS: (roleId: string | number) => `/roles/${roleId}/permissions`,
    TOGGLE_PERMISSION: (roleId: string | number) => `/roles/${roleId}/toggle-permission`,
    MEMBERS: (roleId: string | number) => `/roles/${roleId}/members`,
  },
  PERMISSIONS: {
    BASE: "/permissions",
    MODULES: "/permissions/modules",
    ME: "/permissions/me",
    BY_ID: (permissionId: string | number) => `/permissions/${permissionId}`,
  },

  // Hệ thống & Cấu hình (System Logs & Configs)
  SYSTEM: {
    LOGS: "/system-logs",
    CONFIG: "/system-configs",
    SETTINGS: "/system-settings",
  },
  AUDIT_LOGS: {
    BASE: "/audit-logs",
    PAGED: "/audit-logs/paged",
  },
} as const;

export type ApiEndpoints = typeof API_ENDPOINTS;

