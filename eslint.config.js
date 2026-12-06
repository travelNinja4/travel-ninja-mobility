// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const eslintPluginPrettierRecommended = require("eslint-plugin-prettier/recommended");

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    // plop generators run in Node (CommonJS)
    files: ["generators/**/*.js"],
    languageOptions: {
      globals: { __dirname: "readonly", require: "readonly", module: "writable" },
    },
  },
  {
    ignores: ["dist/*", ".expo/*", "coverage/*", "expo-env.d.ts"],
  },
]);
