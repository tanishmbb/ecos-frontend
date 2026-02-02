import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  optimizeDeps: {
    include: ["recharts"],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Core React libraries
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          // UI libraries
          "ui-vendor": ["@headlessui/react", "lucide-react"],
          // Charts library (large)
          "charts-vendor": ["recharts"],
          // Form handling
          "form-vendor": ["react-hook-form", "@hookform/resolvers", "zod"],
          // QR code related
          "qr-vendor": ["html5-qrcode", "qrcode.react"],
          // State management & HTTP
          "utils-vendor": ["zustand", "axios"],
        },
      },
    },
  },
});
