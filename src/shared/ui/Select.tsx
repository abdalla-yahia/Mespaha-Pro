import * as RadixSelect from '@radix-ui/react-select';
import { useId, useMemo, useState } from 'react';
import { Check, ChevronDown, Search } from '@/shared/icons';
import { cn } from './cn';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean | undefined;
};

type SelectBaseProps = {
  /** الخيارات. */
  options: readonly SelectOption[];
  /** القيمة الحالية (مُتحكَّم فيها). */
  value?: string | undefined;
  /** القيمة الابتدائية (غير مُتحكَّم فيها). */
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** التسمية فوق الحقل. */
  label: string;
  /** نص يظهر عند عدم الاختيار. */
  placeholder?: string | undefined;
  /** رسالة خطأ أسفل الحقل. */
  error?: string | undefined;
  disabled?: boolean | undefined;
};

type SelectProps = SelectBaseProps &
  (
    | { searchable?: false | undefined; searchPlaceholder?: never; emptyLabel?: never }
    | {
        searchable: true;
        /** نص حقل البحث من i18n. */
        searchPlaceholder: string;
        /** نص حالة «لا نتائج» من i18n. */
        emptyLabel: string;
      }
  );

/**
 * قائمة اختيار — مبنية على Radix Select (لوحة مفاتيح كاملة،
 * بحث اختياري داخل القائمة). لا `<select>` أصلي في أي مكان.
 *
 * @example
 * ```tsx
 * <Select
 *   label={t('radio.station')}
 *   options={stations}
 *   value={stationId}
 *   onValueChange={setStationId}
 *   searchable
 *   searchPlaceholder={t('common.search')}
 *   emptyLabel={t('common.noResults')}
 * />
 * ```
 */
export function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  placeholder,
  error,
  disabled,
  searchable,
  searchPlaceholder,
  emptyLabel,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const labelId = useId();

  const filtered = useMemo(() => {
    if (!searchable || query.trim() === '') return options;
    const needle = query.trim();
    return options.filter((option) => option.label.includes(needle));
  }, [options, query, searchable]);

  const selected = options.find((option) => option.value === value);

  return (
    <div className="flex w-full flex-col gap-1.5">
      <RadixSelect.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery('');
        }}
        disabled={disabled}
      >
        <label id={labelId} className="text-sm font-bold text-text">
          {label}
        </label>
        <RadixSelect.Trigger
          aria-labelledby={labelId}
          aria-invalid={error ? true : undefined}
          className={cn(
            'group flex min-h-11 w-full items-center justify-between gap-2 rounded-md border bg-surface px-3 py-2 text-base text-text',
            'transition-colors duration-(--duration-base) ease-(--ease-standard)',
            'focus:border-focus data-[placeholder]:text-text-muted',
            error ? 'border-danger-ink' : 'border-border-strong',
            disabled && 'cursor-not-allowed opacity-60',
          )}
        >
          <RadixSelect.Value placeholder={placeholder ?? label}>
            {selected?.label}
          </RadixSelect.Value>
          <RadixSelect.Icon asChild>
            <ChevronDown
              className="size-5 shrink-0 text-text-muted transition-transform duration-(--duration-base) group-data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            sideOffset={4}
            className="z-dropdown max-h-80 w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-surface-raised text-text shadow-lg"
          >
            {searchable === true && (
              <div className="flex items-center gap-2 border-b border-border bg-surface-raised p-2">
                <Search className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    // نوقف انتشار كل المفاتيح إلا Esc حتى لا يخطفها
                    // التنقّل الحرفي لـ Radix أثناء الكتابة.
                    if (event.key !== 'Escape') event.stopPropagation();
                  }}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-text-muted"
                />
              </div>
            )}
            <RadixSelect.Viewport className="max-h-64 overflow-y-auto p-1">
              {filtered.length === 0 ? (
                <p className="px-3 py-2 text-sm text-text-muted">{emptyLabel}</p>
              ) : (
                filtered.map((option) => (
                  <RadixSelect.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className={cn(
                      'flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-base outline-none',
                      'data-[highlighted]:bg-primary-soft data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60',
                    )}
                  >
                    <span className="w-5 shrink-0">
                      <RadixSelect.ItemIndicator>
                        <Check className="size-4 text-primary" aria-hidden="true" />
                      </RadixSelect.ItemIndicator>
                    </span>
                    <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                  </RadixSelect.Item>
                ))
              )}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
      {error && (
        <p role="alert" className="text-sm font-bold text-danger-ink">
          {error}
        </p>
      )}
    </div>
  );
}
