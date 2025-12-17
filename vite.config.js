import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // CORRECCIÓN FINAL: Apuntamos al archivo que SÍ existe en tu captura
      "react-map-gl": path.resolve(
        __dirname,
        "./node_modules/react-map-gl/dist/mapbox.js"
      ),
    },
  },
});
