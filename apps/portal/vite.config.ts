import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
export default defineConfig(({mode})=>({
  base: "./",
  plugins: [vue()],
  build: {
    target: "es2020",
    ...(mode==='portable'?{
      outDir:'../../dist/.portable-staging',
      copyPublicDir:false,
      modulePreload:false,
      rollupOptions:{output:{format:'iife',inlineDynamicImports:true}},
    }:{}),
  },
}));
