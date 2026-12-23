import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const featureInternals = {
  group: ["@/features/*/**"],
  message:
    "Import a feature through its barrel (@/features/<domain>), not internal files.",
};

const deepHooks = {
  group: ["@/hooks/*"],
  message:
    "Import cross-module hooks through the barrel (@/hooks), not deep paths.",
};

const clientServerBoundary = {
  regex: "^@/server(?!/[^/]+/actions$)(?:/|$)",
  message: "Client code may import only @/server/<domain>/actions.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Global module-boundary guards. Later blocks repeat applicable base patterns
  // because ESLint replaces rule options rather than merging across config entries.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [featureInternals, deepHooks] },
      ],
    },
  },
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            featureInternals,
            deepHooks,
            clientServerBoundary,
            {
              group: [
                "@/features",
                "@/features/*",
                "../features",
                "../features/**",
                "../../features/**",
              ],
              message:
                "Components must stay domain-neutral and never import from features.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/features/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            featureInternals,
            deepHooks,
            clientServerBoundary,
            {
              group: ["@/features", "@/features/*"],
              message:
                "Features must not import other features; lift shared code to @/lib, @/hooks, or @/components/ui.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/hooks/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            featureInternals,
            clientServerBoundary,
            {
              group: ["@/hooks", "@/hooks/*"],
              message:
                "Inside src/hooks/, import siblings by relative path, not via @/hooks.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/lib/api/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@tanstack/react-query",
              message:
                "Place React Query hooks under src/hooks/queries/, not src/lib/api/.",
            },
          ],
          patterns: [featureInternals, deepHooks],
        },
      ],
    },
  },
  {
    files: ["src/lib/api/contract.ts", "src/lib/api/case-converter.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@tanstack/react-query",
              message:
                "Place React Query hooks under src/hooks/queries/, not src/lib/api/.",
            },
          ],
          patterns: [
            {
              group: ["@/*"],
              message:
                "Keep contract and case-converter free of @/* imports so Node --test can load them directly.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "src/env.ts",
      "src/server/env.ts",
      "src/proxy.ts",
      "**/*.test.*",
    ],
    rules: {
      "no-restricted-properties": [
        "error",
        {
          object: "process",
          property: "env",
          message:
            "Read environment variables through @/env (client) or @/server/env (server), not process.env directly.",
        },
      ],
    },
  },
  {
    files: ["src/server/**/*.ts"],
    ignores: ["src/server/logger.ts"],
    rules: {
      "no-console": "error",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/lib/api/contract.ts", "**/*.test.*"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "Literal[value=/(?:^|\\/)api\\/v1(?:\\/|$)|^\\/health(?:\\/|$)/]",
          message:
            "Import shared API prefixes and paths from @/lib/api/contract instead of repeating literals.",
        },
        {
          selector:
            "TemplateElement[value.raw=/(?:^|\\/)api\\/v1(?:\\/|$)|^\\/health(?:\\/|$)/]",
          message:
            "Import shared API prefixes and paths from @/lib/api/contract instead of repeating literals.",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generated by `pnpm gen:api`.
    "src/types/contract.gen.ts",
  ]),
]);

export default eslintConfig;
