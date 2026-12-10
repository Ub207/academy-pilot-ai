import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';
const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });
const config = [
  { ignores: [".next/**", ".next-dev/**", ".npm-cache/**", "verification-*/**", "out/**", "coverage/**", "next-env.d.ts", "*.tsbuildinfo"] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  { files: ["tests/**/*.cjs"], rules: { "@typescript-eslint/no-require-imports": "off" } },
];

export default config;
