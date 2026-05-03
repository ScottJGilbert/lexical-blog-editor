import { afterEach, vi } from "vitest";

// Mock IntersectionObserver (if needed for serverless)
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
} as any;

// Cleanup after each test
afterEach(() => {
  vi.clearAllMocks();
});
