import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Git worktrees under .claude/ hold stale copies of the test files.
    exclude: [...configDefaults.exclude, '.claude/**'],
  },
});
