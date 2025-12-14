const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

module.exports = tseslint.config(
  /* ================================
   * TypeScript files
   * ================================ */
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: {
        project: ['src/tsconfig.app.json', 'src/tsconfig.spec.json'],
        tsconfigRootDir: __dirname
      }
    },
    extends: [
      ...tseslint.configs.recommended,
      ...angular.configs.tsRecommended
    ]
  },

  /* ================================
   * Angular HTML templates
   * ================================ */
  {
    files: ['**/*.html'],
    extends: [
      ...angular.configs.templateRecommended
    ],

    // 🔑 CRITICAL FIX:
    // Disable ALL TypeScript rules for templates
    rules: {
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off'
    }
  }
);
