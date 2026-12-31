import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import powerbouwer from "@powerbouwer/coding-standards/configs/eslint.mjs";

export default defineConfig([
  globalIgnores([
    "**/node_modules/**",
    "**/.vitepress/dist/**",
    "**/.vitepress/cache/**",
  ]),
  // Webresources config.
  // These are specific to webresources and include both JavaScript and HTML files.
  // This configuration ensures that webresources follow the correct linting rules for browser-based code.
  // Webresources do not use Node.js to import modules and run code, they are intended for browser environments.
  {
    ...powerbouwer.configs.webresources,
    files: ["**/webresources/**/*.{js,mjs,cjs,html,htm}"],
    languageOptions: { globals: { Xrm: "readonly" } },
    plugins: { ...powerbouwer.configs.webresources.plugins },
  },
  // General config
  {
    ...powerbouwer.configs.general,
    files: ["**/*.{js,mjs,cjs,html,htm}", "!**/webresources/**"],
    languageOptions: { globals: globals.node },
    plugins: { ...powerbouwer.configs.webresources.plugins },
  },
]);
