import { useCallback } from 'react';
import { toast } from 'sonner';
import { useT } from '@/context/LanguageContext';

/** Translates service error keys (including "errors.cancelTooLate|24") and shows toasts. */
export function useServiceFeedback() {
  const { t } = useT();

  const translateError = useCallback(
    (err: string) => {
      if (err.includes('|')) {
        const [key, param] = err.split('|');
        return t(key, { hours: param });
      }
      return t(err);
    },
    [t],
  );

  const showError = useCallback(
    (err: string) => {
      toast.error(translateError(err));
    },
    [translateError],
  );

  return { translateError, showError };
}
