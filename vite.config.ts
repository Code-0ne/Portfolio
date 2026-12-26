import { guestbookPlugin } from "./server/guestbook.mjs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  base: "./",
  plugins: [guestbookPlugin(), react(), tailwind()],
});
