import { FILM_FILES } from '../data/films';
import { displayFilmTitle } from '../utils/filmUrl';

export type FilmSelectorProps = {
  /** Currently selected file name, or '' for the placeholder. */
  value: string;
  onSelect: (file: string) => void;
  /** Placeholder shown before any film is chosen. */
  placeholder: string;
  /** Accessible label for the select. */
  label: string;
};

/** The story picker: one `<select>` with the 43 Quran stories. */
export function FilmSelector({ value, onSelect, placeholder, label }: FilmSelectorProps) {
  return (
    <label className="mb-1 block font-bold">
      {label}
      {/*
        صندوق واضح (خلفية سطح + حدود قوية + حشوة من التوكنز) بدل
        `select` شفاف بلا حدود كان لا يُرى منه إلا سهم صغير ونص
        العنصر النائب فيبدو كنص شارد.
      */}
      <select
        value={value}
        onChange={(event) => onSelect(event.target.value)}
        style={{
          display: 'block',
          width: '100%',
          minHeight: 44,
          marginTop: '0.5rem',
          padding: '0.5rem 0.75rem',
          color: 'var(--color-text)',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border-strong)',
          borderRadius: 10,
          fontSize: '1rem',
        }}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {FILM_FILES.map((file) => (
          <option key={file} value={file}>
            {displayFilmTitle(file)}
          </option>
        ))}
      </select>
    </label>
  );
}
