import baseConfig from "./configs/vitest/vitest.base.config";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
  baseConfig,
  defineConfig({
    // Root specific test overrides if any
  })
);
