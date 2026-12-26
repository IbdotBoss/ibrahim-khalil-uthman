import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

// Bug rules stay on. Pure style rules are off, so lint never forces edits that change nothing on the page.
export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [...cloudflare.ignorePatterns, "out/**", ".next/**", "public/**", "scripts/*.js"],
  options: { reportUnusedDisableDirectives: "off" },
  rules: {
    "curly": "off",
    "typescript/array-type": "off",
    "typescript/no-non-null-assertion": "off",
    "no-empty": "off",
    "unicorn/numeric-separators-style": "off",
    "unicorn/consistent-function-scoping": "off",
    "unicorn/prefer-number-properties": "off",
    "import/consistent-type-specifier-style": "off",
    "react/set-state-in-effect": "warn",
    "react/refs": "warn",
    "typescript/no-unsafe-argument": "warn",
    "typescript/no-unsafe-type-assertion": "warn",
    "unicorn/prefer-set-has": "off",
  },
});
