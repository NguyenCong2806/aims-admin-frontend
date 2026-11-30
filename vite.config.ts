import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Đọc cấu hình từ .env linh hoạt theo môi trường
  const env = loadEnv(mode, process.cwd(), "");
  const targetBackend = env.VITE_BACKEND_TARGET;

  return {
    plugins: [
      react(),
      svgr({
        svgrOptions: {
          icon: true,
          // This will transform your SVG to a React component
          exportType: "named",
          namedExport: "ReactComponent",
        },
      }),
    ],
    server: {
      proxy: {
        "/api": {
          target: targetBackend,
          changeOrigin: true,
          secure: false, // Bỏ qua cảnh báo SSL tự ký khi phát triển trên localhost
        },
      },
    },
    build: {
      sourcemap: false, // Tắt source maps để không lộ cấu trúc mã nguồn khi F12 trên production
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules")) {
              if (
                id.includes("react/") ||
                id.includes("react-dom/") ||
                id.includes("react-router/")
              ) {
                return "vendor-react";
              }
              if (id.includes("apexcharts") || id.includes("react-apexcharts")) {
                return "vendor-charts";
              }
              if (id.includes("@fullcalendar")) {
                return "vendor-calendar";
              }
              if (id.includes("xlsx")) {
                return "vendor-excel";
              }
              if (id.includes("@react-jvectormap")) {
                return "vendor-map";
              }
              if (id.includes("@tanstack/react-query")) {
                return "vendor-query";
              }
              if (
                id.includes("sweetalert2") ||
                id.includes("flatpickr") ||
                id.includes("swiper")
              ) {
                return "vendor-ui";
              }
              return "vendor";
            }
          },
        },
      },
    },
    esbuild: {
      drop: mode === "production" ? ["console", "debugger"] : [], // Tự động xóa sạch toàn bộ log debug trên production
    },
  };
});
