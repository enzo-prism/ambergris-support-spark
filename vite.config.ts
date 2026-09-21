import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { getFormspreeEndpoint } from "./src/lib/formspree";

// https://vitejs.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => {
  // Vite embeds form IDs at build time. Never ship production with missing delivery.
  if (process.env.VERCEL_ENV === "production") {
    const env = { ...loadEnv(mode, process.cwd(), "VITE_"), ...process.env };
    for (const key of ["VITE_FORMSPREE_CONTACT_ID", "VITE_FORMSPREE_MEMBERSHIP_ID"]) {
      if (!getFormspreeEndpoint(env[key])) throw new Error(`Missing or invalid ${key}`);
    }
  }
  return ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: isSsrBuild
    ? undefined
    : {
        rollupOptions: {
          output: {
            manualChunks: {
              vendor: ['react', 'react-dom'],
              router: ['react-router-dom'],
            },
          },
        },
      },
  });
});
