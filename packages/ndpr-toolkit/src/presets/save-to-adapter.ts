import type { StorageAdapter } from '../adapters/types';
import { isPromiseLike } from '../utils/promise';

/**
 * Save through an adapter without losing a failure. Yields `false` when the
 * save threw or rejected. Without an `onError` handler the failure is logged,
 * minus the error itself, which can carry the submitted personal data.
 */
export function saveToAdapter<T>(
  source: string,
  adapter: StorageAdapter<T>,
  data: T,
  onError?: (error: unknown) => void,
): boolean | Promise<boolean> {
  const fail = (error: unknown): boolean => {
    if (onError) onError(error);
    else console.warn(`[ndpr-toolkit] ${source} could not save through its adapter.`);
    return false;
  };
  try {
    const result: unknown = adapter.save(data);
    return isPromiseLike(result)
      ? Promise.resolve(result).then(() => true, fail)
      : true;
  } catch (error) {
    return fail(error);
  }
}
