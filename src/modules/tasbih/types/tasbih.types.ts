/**
 * Types for the tasbih (dhikr counter) module.
 * Ported from the legacy page (`mespaha-review/js/app.js` + `index.html`):
 * the live counter, the current dhikr, and the per-dhikr saved counts.
 */
export type DhikrPhrase = {
  /** Exact phrase text as shown on the button — also the legacy storage key. */
  readonly text: string;
  /** Legacy `data-tas` accent colour of the phrase button. */
  readonly accent: string;
};

/** Persisted slice: everything that survives a reload. The live count does not. */
export type TasbihPersistedState = {
  readonly currentDhikr: string;
  readonly saved: Readonly<Record<string, number>>;
  readonly labelValue: number;
};

/** Full store shape: state + the four legacy actions + phrase selection. */
export type TasbihStore = {
  /** Live count shown in the big circle (session only, never persisted). */
  readonly count: number;
  /** Dhikr the actions currently target; default is the general "الذكر". */
  readonly currentDhikr: string;
  /** Saved counts, keyed by dhikr text. */
  readonly saved: Readonly<Record<string, number>>;
  /**
   * Number shown in the `name = number` label. Deliberately NOT derived
   * from `saved`: legacy behaviour shows the saved count, and after
   * "الذكر" (new count) it shows 0 even though a saved value still exists.
   */
  readonly labelValue: number;
  /** Accent of the selected phrase (`null` = general dhikr, default circle). */
  readonly accent: string | null;
  /**
   * The last `restore` found nothing saved. Held in the store (not in a
   * hook's local state) because the restore button and the notice live in
   * different components; the hook translates it into the notice text.
   */
  readonly restoreFailed: boolean;
  /** Tap the circle: live count + 1. The label is untouched. */
  increment: () => void;
  /** حفظ: add the live count to the saved count, then zero the display. */
  save: () => void;
  /**
   * استرجاع: load the saved count of the current dhikr into the counter.
   * Returns `false` when nothing is saved (counter stays as-is).
   */
  restore: () => boolean;
  /** الذكر: start a new count for the general dhikr — display only, saved kept. */
  startNewDhikr: () => void;
  /** Choose a dhikr phrase: retargets the actions and shows its saved count. */
  selectPhrase: (phrase: DhikrPhrase) => void;
  /** تصفير العداد (after confirmation): zero the counter, clear saved counts. */
  confirmReset: () => void;
};
