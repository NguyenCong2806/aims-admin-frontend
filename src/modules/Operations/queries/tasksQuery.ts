import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { taskService } from "../services/taskService";
import { TaskPaginationParams, PaginatedTasksData } from "../models/operations";

export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskKeys.all, "list"] as const,
  list: (params?: TaskPaginationParams) => [...taskKeys.lists(), params] as const,
  pendingCount: () => [...taskKeys.all, "pending-count"] as const,
};

/**
 * Hook truy vấn danh sách công việc phân trang
 * Endpoint: GET /api/v1/tasks/paged?page=1&pageSize=10&filter=pending
 */
export function useTasksQuery(params?: TaskPaginationParams) {
  return useQuery<PaginatedTasksData>({
    queryKey: taskKeys.list(params),
    queryFn: () => taskService.getTasksPaged(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 15, // 15 giây
    refetchInterval: 1000 * 30, // Làm mới tự động mỗi 30s
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook truy vấn số lượng công việc đang chờ (pendingCount)
 * Thường dùng cho badge trên header (icon đồng hồ)
 */
export function useTaskPendingCount(options?: { enabled?: boolean; fallbackCount?: number }) {
  const fallback = options?.fallbackCount ?? 44;

  return useQuery<number>({
    queryKey: taskKeys.pendingCount(),
    queryFn: async () => {
      try {
        return await taskService.getPendingCount();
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

/**
 * Hook invalidate cache của tasks
 */
export function useInvalidateTasks() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: taskKeys.all });
  };
}

/**
 * Hook mutation hoàn thành một công việc
 * Endpoint: PUT /api/v1/tasks/{id}/complete
 */
export function useCompleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => taskService.completeTask(id),
    onMutate: async (id: string | number) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      // Optimistic update cho pendingCount
      queryClient.setQueryData<number>(taskKeys.pendingCount(), (old) => {
        if (typeof old === "number" && old > 0) return old - 1;
        return old;
      });

      // Optimistic update cho danh sách tasks
      queryClient.setQueriesData<PaginatedTasksData>(
        { queryKey: taskKeys.lists() },
        (old) => {
          if (!old || !old.items) return old;
          return {
            ...old,
            pendingCount: Math.max(0, (old.pendingCount || 1) - 1),
            items: old.items.map((item) =>
              String(item.id) === String(id)
                ? {
                    ...item,
                    status: "COMPLETED",
                    urgencyLabel: "Đã hoàn thành",
                    completed_at: new Date().toISOString(),
                    completedAt: new Date().toISOString(),
                    completed_by: "System Administrator",
                    completedBy: "System Administrator",
                  }
                : item
            ),
          };
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.pendingCount() });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
    onError: (error, id) => {
      console.error(`Lỗi khi gọi API hoàn thành task ${id}:`, error);
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}
