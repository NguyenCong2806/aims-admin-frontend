import { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Dropdown } from "../ui/dropdown/Dropdown";
import {
  useTasksQuery,
  useTaskPendingCount,
  useCompleteAllTasks,
  ActionableTask,
  formatRelativeTime,
  INITIAL_ACTIONABLE_TASKS,
} from "../../modules/Operations";

export default function ActivitiesDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"pending" | "all">("pending");
  const navigate = useNavigate();

  // Gọi API lấy danh sách công việc phân trang: GET /api/v1/tasks/paged?page=1&pageSize=10&filter=pending
  const { data: apiData, isLoading } = useTasksQuery({
    page: 1,
    pageSize: 10,
    filter: activeFilter,
  });

  // Lấy số lượng công việc chờ (pendingCount) từ API / fallback 44
  const { data: apiPendingCount } = useTaskPendingCount({ fallbackCount: 44 });

  // Mutation hoàn tất tất cả công việc: PUT /api/v1/tasks/read-all
  const completeAllMutation = useCompleteAllTasks();

  const handleCompleteAll = async () => {
    try {
      await completeAllMutation.mutateAsync();
      toast.success("Đã hoàn tất tất cả công việc!");
    } catch {
      toast.error("Không thể hoàn tất công việc. Vui lòng thử lại!");
    }
  };

  const pendingCount = useMemo(() => {
    if (typeof apiPendingCount === "number" && apiPendingCount > 0) return apiPendingCount;
    if (apiData?.pendingCount !== undefined) return apiData.pendingCount;
    return 44;
  }, [apiPendingCount, apiData]);

  const tasks: ActionableTask[] = useMemo(() => {
    if (apiData?.items && apiData.items.length > 0) {
      return apiData.items;
    }
    return INITIAL_ACTIONABLE_TASKS;
  }, [apiData]);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const closeDropdown = () => {
    setIsOpen(false);
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    closeDropdown();
  };

  const renderPriorityBadge = (priority?: string, urgencyLabel?: string) => {
    const p = (priority || "").toUpperCase();
    if (p === "URGENT") {
      return (
        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/50 dark:border-rose-900/50">
          {urgencyLabel || "Khẩn cấp"}
        </span>
      );
    }
    if (p === "HIGH") {
      return (
        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/50">
          {urgencyLabel || "Hôm nay"}
        </span>
      );
    }
    if (p === "MEDIUM") {
      return (
        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/50 dark:border-blue-900/50">
          {urgencyLabel || "Đang chờ"}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-200/50 dark:border-gray-700/50">
        {urgencyLabel || "Bình thường"}
      </span>
    );
  };

  return (
    <div className="relative">
      {/* Icon đồng hồ kích thước chuẩn h-10 w-10 tương đồng với icon thông báo */}
      <button
        className="relative flex items-center justify-center text-gray-500 transition-colors bg-white border border-gray-200 rounded-full dropdown-toggle hover:text-gray-700 h-10 w-10 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white cursor-pointer shadow-2xs"
        onClick={toggleDropdown}
        title="Công việc & Hạn chót cần xử lý (SLA)"
        aria-label="Actionable Tasks"
      >
        {/* Badge đếm số công việc tồn đọng (pendingCount: 44) */}
        {pendingCount > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-rose-500 rounded-full shadow-xs ring-2 ring-white dark:ring-gray-900 animate-in zoom-in-75 duration-200">
            {pendingCount > 99 ? "99+" : pendingCount}
          </span>
        )}
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute -right-20 sm:right-0 mt-2 flex w-[350px] sm:w-[420px] flex-col rounded-2xl border border-gray-200/80 bg-white p-0 shadow-2xl dark:border-gray-800 dark:bg-gray-900 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header Công việc cần xử lý */}
        <div className="flex items-center justify-between p-3.5 pb-2.5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40">
          <div className="flex items-center gap-2">
            <h5 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              Công việc cần xử lý
            </h5>
            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {pendingCount} việc chờ
            </span>
          </div>

          <div className="flex items-center gap-2">
            {pendingCount > 0 && (
              <button
                onClick={handleCompleteAll}
                disabled={completeAllMutation.isPending}
                className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer disabled:opacity-50"
                title="Đánh dấu đã hoàn thành tất cả (PUT /api/v1/tasks/read-all)"
              >
                Xong tất cả
              </button>
            )}
            <button
              onClick={() => setActiveFilter(activeFilter === "pending" ? "all" : "pending")}
              className="text-[11px] px-2 py-0.5 rounded-lg font-medium text-gray-600 dark:text-gray-300 bg-gray-200/60 dark:bg-gray-700/60 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
            >
              {activeFilter === "pending" ? "Đang chờ" : "Tất cả"}
            </button>
            <button
              onClick={closeDropdown}
              className="text-xs text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>

        {/* Danh sách các công việc hành động */}
        <div className="p-2 space-y-2 max-h-[380px] overflow-y-auto">
          {isLoading && tasks.length === 0 ? (
            <div className="p-6 text-center text-xs text-gray-400">
              Đang tải danh sách công việc...
            </div>
          ) : tasks.length === 0 ? (
            <div className="p-6 text-center text-xs text-gray-400">
              Không có công việc nào cần xử lý.
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => handleNavigate(task.actionUrl || task.action_url || "/giam-sat-may-tram")}
                className="p-3 rounded-xl border border-gray-100 dark:border-gray-800/80 hover:bg-gray-50/80 dark:hover:bg-gray-800/60 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 shrink-0">
                      {task.taskCode || task.task_code}
                    </span>
                    <span className="text-xs font-semibold text-gray-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
                      {task.title}
                    </span>
                  </div>
                  <div className="shrink-0">
                    {renderPriorityBadge(task.priority, task.urgencyLabel)}
                  </div>
                </div>

                {task.description && (
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                    {task.description}
                  </p>
                )}

                <div className="flex items-center justify-between mt-2 pt-1 border-t border-gray-50 dark:border-gray-800/50 text-[10px] text-gray-400">
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Hạn: {task.dueDate ? formatRelativeTime(task.dueDate) : "Hôm nay"}
                  </span>
                  <span className="text-brand-600 dark:text-brand-400 font-medium group-hover:underline flex items-center gap-0.5">
                    Xử lý ngay
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer điều hướng nhanh */}
        <div className="p-2.5 bg-gray-50/80 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 text-center">
          <button
            onClick={() => handleNavigate("/cong-viec-xu-ly")}
            className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Xem toàn bộ {pendingCount} công việc cần xử lý</span>
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </Dropdown>
    </div>
  );
}
