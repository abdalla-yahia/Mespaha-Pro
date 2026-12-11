import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';

export default tseslint.config(
  {
    ignores: [
      'dist',
      'node_modules',
      'coverage',
      'playwright-report',
      'test-results',
      'public',
      // سكربتات أدوات تحقق في .fix1-evidence (shot.mjs…) — سكربتات
      // Node تستخدم `process`/`document`/`window` فتفشل no-undef؛
      // الـ .gitignore يحتوي المجلد لكن ESLint لا يقرأه.
      '.fix1-evidence',
      '.fix2-evidence',
      // مجلد أدلة تحقق الرئيسية (.home-evidence/verify/*.mjs + measurements.json)
      // — سكربتات Node وملف JSON مولّد آليًا؛ نفس نمط .fix1/.fix2.
      '.home-evidence',
      // مجلد أدلة تحقق المصحف (.moshaf-evidence/verify/*.mjs) — نفس
      // سكربتات Node السابقة: تُنشأ بعد تشغيل البوابات فتكسر
      // `npm run lint` بمئات أخطاء no-undef رغم أنها gitignored.
      '.moshaf-evidence',
      // ملف أدوات مؤقت للمنسّق (harness self-test) — ليس كود منتج.
      'harness.config.ts',
      // المجلدات القديمة للموقع الستاتيك — ليست كود React ولا تُفحص؛
      // تُحتفظ بها لأصولها فقط (صور المصحف، الصوت، JSON).
      // بدون هذا الاستثناء يفحص `eslint .` ملفات JS القديمة (مثل
      // Moshaf/js/app.js وpage-flip.browser.js) ويفشل بمئات أخطاء
      // no-undef لأنها سكربتات متصفح بلا نظام وحدات — وهذا عيب في
      // الإعداد لا في كود React (اكتُشف عند أول clone حقيقي 2026-12-09).
      'Films',
      'Moshaf',
      'Audio',
      'Images',
      'css',
      'js',
      'data',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [...tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.es2022,
      },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    // اختبارات E2E لها مشروعها الخاص (tsconfig.e2e.json) ولا يدخل في المشروع
    // الرئيسي، فتُفحص بلا قواعد معتمدة على الأنواع بدل أن تفشل خدمة المشروع.
    files: ['tests/**/*.ts'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: false,
      },
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'src/test/**'],
    languageOptions: {
      globals: {
        ...globals.vitest,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    files: ['vite.config.ts', 'vitest.config.ts', 'playwright.config.ts', 'scripts/**'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ['eslint.config.js', 'scripts/*.mjs'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
);
