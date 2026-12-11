import { useEffect, useRef } from 'react';
import { GOOGLE_CSE_SCRIPT_ID, GOOGLE_CSE_SCRIPT_SRC } from '../constants/searchConstants';

export type GoogleSearchProps = {
  /** Accessible label for the search region. */
  label: string;
};

/**
 * Google search (CSE) — an **external embed**, not a native search box.
 * The CSE script (see `searchConstants.ts` for the engine id) is injected
 * once; Google renders its own input + results inside the
 * `<div class="gcse-search">`. If the script is blocked, the container
 * stays empty rather than throwing — the legacy page crashed on
 * `querySelector('input.gsc-input').focus()` in exactly that case.
 */
export function GoogleSearch({ label }: GoogleSearchProps) {
  const loadedRef = useRef(false);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    if (document.getElementById(GOOGLE_CSE_SCRIPT_ID)) return;
    const script = document.createElement('script');
    script.id = GOOGLE_CSE_SCRIPT_ID;
    script.async = true;
    script.src = GOOGLE_CSE_SCRIPT_SRC;
    document.body.appendChild(script);
  }, []);

  return (
    <div
      className="gcse-search"
      id="google-search"
      aria-label={label}
      style={{ width: '10%', maxWidth: '100%', minWidth: 0 }}
    />
  );
}
