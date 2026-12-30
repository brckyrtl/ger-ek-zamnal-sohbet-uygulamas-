import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Socket.IO bağlantısını Node sunucusuna yönlendir
    proxy: {
      "/socket.io": { target: "http://127.0.0.1:3001", ws: true },
    },
  },
});
