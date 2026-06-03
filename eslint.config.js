const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  ...expoConfig,
  {
    ignores: [
      '.agents/',
      '.expo/',
      '.pi/',
      'android/',
      'dist/',
      'docs/',
      'ios/',
      'node_modules/',
      'tasks/',
      'web-build/',
    ],
  },
  {
    files: ['src/**/*.test.ts'],
    rules: {
      'import/namespace': 'off',
    },
  },
]);
