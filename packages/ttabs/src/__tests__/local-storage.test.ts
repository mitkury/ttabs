import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalStorageAdapter } from 'ttabs-svelte';

describe('LocalStorageAdapter with blocked browser storage', () => {
  beforeEach(() => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Storage access is blocked', 'SecurityError');
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('loads without a saved layout', () => {
    expect(new LocalStorageAdapter('layout').load()).toBeNull();
  });

  it('does not throw when a debounced save runs', () => {
    vi.useFakeTimers();
    new LocalStorageAdapter('layout').save({});

    expect(() => vi.runAllTimers()).not.toThrow();
  });
});
