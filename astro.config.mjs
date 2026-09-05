// @ts-check
import { defineConfig } from "astro/config";

// 静态输出即可：无框架集成、无服务端渲染需求
export default defineConfig({
  output: "static",
  compressHTML: true,
});
