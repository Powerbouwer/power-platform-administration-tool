import { defineConfig, globalIgnores } from "eslint/config";
import eslintConfig from "@powerbouwer/coding-standards/configs/eslint.mjs";

export default defineConfig([
  globalIgnores(["**/node_modules/**"]),
  ...eslintConfig
]);
