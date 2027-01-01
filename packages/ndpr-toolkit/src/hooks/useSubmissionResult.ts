import { useCallback, useState } from 'react';
import { isPromiseLike } from '../utils/promise';

/**
 * Tracks what an `onSubmit` handler returned, so a form confirms a submission
 * only once it has gone through. A promise is awaited and a rejection counts
 * as a failure; any other return value counts as done.
 */
export function useSubmissionResult(): {
  isPending: boolean;
  hasFailed: boolean;
  track: (result: unknown, onDone: () => void) => void;
} {
  const [isPending, setIsPending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const track = useCallback((result: unknown, onDone: () => void) => {
    setHasFailed(false);
    if (!isPromiseLike(result)) {
      onDone();
      return;
    }
    setIsPending(true);
    result.then(
      () => {
        setIsPending(false);
        onDone();
      },
      () => {
        // Not logged in full: the error can carry the submitted personal data.
        console.warn('[ndpr-toolkit] A submission failed; the form showed an error.');
        setIsPending(false);
        setHasFailed(true);
      },
    );
  }, []);

  return { isPending, hasFailed, track };
}
