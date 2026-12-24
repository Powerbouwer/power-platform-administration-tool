// https://vitepress.dev/guide/custom-theme
import type { Theme } from "vitepress";
import { VPButton } from "vitepress/theme";
import { MermaidTheme } from "@unify-js/vitepress-mermaid";
import "@unify-js/vitepress-mermaid/style.css";
import "./custom.css";

export default {
  extends: MermaidTheme,
  enhanceApp(context) {
    MermaidTheme.enhanceApp(context);
    context.app.component("VPButton", VPButton);
  },
} satisfies Theme;
