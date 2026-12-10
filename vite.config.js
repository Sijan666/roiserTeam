import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("react-icons/lib")) return "ui-icons";
          if (id.includes("@headlessui")) return "headlessui";
          if (id.includes("react-dom") || id.includes("react-router") || /[\\/]node_modules[\\/]react[\\/]/.test(id)) {
            return "react-vendor";
          }
        },
      },
    },
  },
})
