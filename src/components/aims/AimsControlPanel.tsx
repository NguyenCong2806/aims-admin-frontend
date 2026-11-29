import React, { useState, useRef, useEffect } from "react";

export type ViewMode = "list" | "kanban";

export interface AimsControlPanelProps {
  title: string;
  subtitle?: string;
  totalRecords: number;
  pageIndex?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onAddNew?: () => void;
  addNewLabel?: string;
  onExportExcel?: () => void;
  onImportExcel?: () => void;
  importExcelLabel?: string;
  selectedCount?: number;
  onClearSelection?: () => void;
  onBatchDelete?: () => void;
  viewMode?: ViewMode;
  onViewModeChange?: (mode: ViewMode) => void;
  isFetching?: boolean;
}

export const AimsControlPanel: React.FC<AimsControlPanelProps> = ({
  title,
  subtitle,
  totalRecords,
  pageIndex = 1,
  pageSize = 20,
  onPageChange = () => {},
  onPageSizeChange,
  pageSizeOptions = [10, 20, 25, 50, 100],
  searchTerm,
  onSearchChange,
  onAddNew,
  addNewLabel = "Thêm mới",
  onExportExcel: _onExportExcel,
  onImportExcel,
  importExcelLabel,
  selectedCount = 0,
  onClearSelection,
  onBatchDelete,
  viewMode = "list",
  onViewModeChange,
  isFetching = false,
}) => {
  const [isActionsDropdownOpen, setIsActionsDropdownOpen] = useState(false);
  const actionsDropdownRef = useRef<HTMLDivElement>(null);

  // Trạng thái phân trang tùy chỉnh
  const [internalPageSize, setInternalPageSize] = useState<number>(pageSize);
  const [isPaginationDropdownOpen, setIsPaginationDropdownOpen] = useState(false);
  const paginationDropdownRef = useRef<HTMLDivElement>(null);
  const [jumpPageInput, setJumpPageInput] = useState<string>("");

  useEffect(() => {
    setInternalPageSize(pageSize);
  }, [pageSize]);

  const effectivePageSize = onPageSizeChange ? pageSize : internalPageSize;
  const startItem = totalRecords === 0 ? 0 : (pageIndex - 1) * effectivePageSize + 1;
  const endItem = Math.min(pageIndex * effectivePageSize, totalRecords);
  const totalPages = Math.ceil(totalRecords / effectivePageSize) || 1;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        actionsDropdownRef.current &&
        !actionsDropdownRef.current.contains(e.target as Node)
      ) {
        setIsActionsDropdownOpen(false);
      }
      if (
        paginationDropdownRef.current &&
        !paginationDropdownRef.current.contains(e.target as Node)
      ) {
        setIsPaginationDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePageSizeChange = (newSize: number) => {
    if (onPageSizeChange) {
      onPageSizeChange(newSize);
    } else {
      setInternalPageSize(newSize);
    }
    onPageChange(1);
    setIsPaginationDropdownOpen(false);
  };

  const handleJumpPage = (e: React.FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(jumpPageInput, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      onPageChange(pageNum);
      setIsPaginationDropdownOpen(false);
      setJumpPageInput("");
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border-b border-gray-200/80 dark:border-gray-800 px-4 sm:px-6 py-2.5 transition-colors shadow-2xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        
        {/* Left: Action Buttons + Selection + Title */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Primary Action Button (AIMS Royal Indigo Gradient) */}
          {onAddNew && (
            <button
              onClick={onAddNew}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 active:scale-95 rounded-lg shadow-xs transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{addNewLabel}</span>
            </button>
          )}

          {/* Import Excel */}
          {onImportExcel && (
            <button
              onClick={onImportExcel}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300/80 dark:border-emerald-800 rounded-lg transition-colors cursor-pointer"
              title="Nhập dữ liệu từ file Excel / CSV"
            >
              <svg className="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>{importExcelLabel || "Nhập Excel"}</span>
            </button>
          )}

          {/* Title & Live sync indicator */}
          <div className="flex items-center gap-2 pl-1 border-l border-gray-200 dark:border-gray-700">
            <h1 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white leading-none">
              {title}
            </h1>
            {subtitle && (
              <span className="hidden md:inline text-xs text-gray-500 dark:text-gray-400">
                ({subtitle})
              </span>
            )}
            {isFetching && (
              <span
                className="w-2 h-2 rounded-full bg-brand-500 animate-ping"
                title="Đang cập nhật..."
              />
            )}
          </div>

          {/* Batch Selection Action Bar */}
          {selectedCount > 0 && (
            <div className="flex items-center gap-2 animate-in fade-in zoom-in-95 duration-150">
              <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-brand-800 dark:text-brand-200 bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800/60 rounded-lg">
                <span>{selectedCount} đã chọn</span>
                {onClearSelection && (
                  <button
                    onClick={onClearSelection}
                    className="hover:text-red-500 font-bold ml-1 cursor-pointer"
                    title="Bỏ chọn tất cả"
                  >
                    ✕
                  </button>
                )}
              </span>

              {/* Actions Dropdown */}
              <div className="relative" ref={actionsDropdownRef}>
                <button
                  onClick={() => setIsActionsDropdownOpen(!isActionsDropdownOpen)}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg border border-gray-300/80 dark:border-gray-600 transition-colors cursor-pointer"
                >
                  <span>⚙ Tác vụ</span>
                  <svg className="w-3.5 h-3.5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>

                {isActionsDropdownOpen && (
                  <div className="absolute left-0 mt-1.5 w-44 py-1 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 animate-in fade-in duration-100">
                    {onBatchDelete && (
                      <button
                        onClick={() => {
                          setIsActionsDropdownOpen(false);
                          onBatchDelete();
                        }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 text-left transition-colors cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Xóa các mục đã chọn</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setIsActionsDropdownOpen(false);
                        onClearSelection?.();
                      }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 text-left transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      <span>Bỏ chọn</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Search + Compact Pagination + View Switcher */}
        <div className="flex items-center gap-3 self-end lg:self-auto w-full lg:w-auto justify-between lg:justify-end">
          
          {/* Search Box */}
          <div className="relative flex-1 sm:w-60 max-w-xs">
            <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-gray-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm kiếm..."
              className="w-full pl-8 pr-7 py-1.5 text-xs sm:text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:bg-white dark:focus:bg-gray-900 transition-all placeholder:text-gray-400"
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute inset-y-0 right-0 flex items-center pr-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Compact Pagination: Điều chỉnh số lượng & chuyển trang */}
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 select-none">
            {/* Bộ chọn số lượng bản ghi mỗi trang (Page Size Selector) */}
            <div className="relative">
              <select
                value={effectivePageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="h-7 pl-2 pr-5 text-xs font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 border border-gray-200 dark:border-gray-700 rounded-md outline-none cursor-pointer focus:ring-1 focus:ring-brand-500 appearance-none transition-colors"
                title="Chọn số lượng bản ghi hiển thị trên mỗi trang"
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size} / trang
                  </option>
                ))}
              </select>
              <svg
                className="w-3 h-3 text-gray-400 pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </div>

            {/* Bấm vào 1-10 / 20 để mở popup điều chỉnh số trang & số dòng */}
            <div className="relative" ref={paginationDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setIsPaginationDropdownOpen(!isPaginationDropdownOpen);
                  setJumpPageInput(String(pageIndex));
                }}
                className="flex items-center gap-1 px-1.5 py-1 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                title="Bấm để điều chỉnh số hoặc chuyển nhanh đến trang bất kỳ"
              >
                <span className="whitespace-nowrap">
                  {startItem}-{endItem} / {totalRecords}
                </span>
                <svg
                  className={`w-3 h-3 text-gray-400 transition-transform ${
                    isPaginationDropdownOpen ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {/* Popover điều chỉnh phân trang */}
              {isPaginationDropdownOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-60 rounded-xl bg-white dark:bg-gray-850 p-3 shadow-xl border border-gray-200/90 dark:border-gray-700/80 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Điều chỉnh phân trang
                  </div>

                  {/* Mục 1: Chọn số dòng */}
                  <div className="mb-3">
                    <label className="block text-[11px] text-gray-600 dark:text-gray-300 mb-1.5">
                      Số bản ghi / trang:
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {pageSizeOptions.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handlePageSizeChange(size)}
                          className={`py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer text-center ${
                            effectivePageSize === size
                              ? "bg-brand-600 text-white shadow-2xs"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mục 2: Nhảy tới trang cụ thể */}
                  <div className="pt-2.5 border-t border-gray-100 dark:border-gray-800">
                    <label className="block text-[11px] text-gray-600 dark:text-gray-300 mb-1.5">
                      Đi đến trang (1 - {totalPages}):
                    </label>
                    <form onSubmit={handleJumpPage} className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={totalPages}
                        value={jumpPageInput}
                        onChange={(e) => setJumpPageInput(e.target.value)}
                        className="w-16 px-2 py-1 text-xs text-center bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500 font-semibold"
                        autoFocus
                      />
                      <span className="text-[11px] text-gray-400">/ {totalPages}</span>
                      <button
                        type="submit"
                        className="ml-auto px-2.5 py-1 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors cursor-pointer"
                      >
                        Đi
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Nút Trước / Sau */}
            <div className="flex items-center">
              <button
                disabled={pageIndex <= 1}
                onClick={() => onPageChange(pageIndex - 1)}
                className="p-1 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                title="Trang trước"
              >
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              <button
                disabled={pageIndex >= totalPages}
                onClick={() => onPageChange(pageIndex + 1)}
                className="p-1 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                title="Trang sau"
              >
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          {/* View Switcher: List [≡] and Grid/Kanban [⊞] */}
          {onViewModeChange && (
            <div className="flex items-center p-0.5 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <button
                onClick={() => onViewModeChange("list")}
                className={`p-1.5 rounded-md transition-all cursor-pointer ${
                  viewMode === "list"
                    ? "bg-white dark:bg-gray-700 text-brand-600 dark:text-brand-400 shadow-2xs font-bold"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
                }`}
                title="Xem dạng Danh sách (List View)"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
              </button>
              <button
                onClick={() => onViewModeChange("kanban")}
                className={`p-1.5 rounded-md transition-all cursor-pointer ${
                  viewMode === "kanban"
                    ? "bg-white dark:bg-gray-700 text-brand-600 dark:text-brand-400 shadow-2xs font-bold"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
                }`}
                title="Xem dạng Thẻ (Grid View)"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AimsControlPanel;
