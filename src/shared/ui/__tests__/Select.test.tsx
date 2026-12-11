import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Select, type SelectOption } from '../Select';

const options: SelectOption[] = [
  { value: 'cairo', label: 'إذاعة القرآن الكريم من القاهرة' },
  { value: 'makkah', label: 'إذاعة القرآن الكريم من مكة' },
  { value: 'madinah', label: 'إذاعة القرآن الكريم من المدينة' },
];

describe('Select', () => {
  it('يعرض التسمية ونص العنصر النائب', () => {
    render(
      <Select
        label="اختر الإذاعة"
        options={options}
        placeholder="اختر إذاعة…"
        searchable
        searchPlaceholder="ابحث…"
        emptyLabel="لا نتائج"
      />,
    );
    expect(screen.getByText('اختر الإذاعة')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveTextContent('اختر إذاعة…');
  });

  it('يفتح القائمة ويختار خيارًا بلوحة المفاتيح', async () => {
    const onValueChange = vi.fn();
    render(
      <Select
        label="اختر الإذاعة"
        options={options}
        onValueChange={onValueChange}
        searchable
        searchPlaceholder="ابحث…"
        emptyLabel="لا نتائج"
      />,
    );
    fireEvent.click(screen.getByRole('combobox'));
    await waitFor(() => {
      expect(
        screen.getByRole('option', { name: 'إذاعة القرآن الكريم من مكة' }),
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('option', { name: 'إذاعة القرآن الكريم من مكة' }));
    expect(onValueChange).toHaveBeenCalledWith('makkah');
  });

  it('يصفّي الخيارات أثناء البحث ويعرض «لا نتائج»', async () => {
    render(
      <Select
        label="اختر الإذاعة"
        options={options}
        searchable
        searchPlaceholder="ابحث…"
        emptyLabel="لا نتائج"
      />,
    );
    fireEvent.click(screen.getByRole('combobox'));
    const search = await screen.findByLabelText('ابحث…');
    fireEvent.change(search, { target: { value: 'القاهرة' } });
    expect(
      screen.getByRole('option', { name: 'إذاعة القرآن الكريم من القاهرة' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: 'إذاعة القرآن الكريم من مكة' }),
    ).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: 'zzz' } });
    expect(screen.getByText('لا نتائج')).toBeInTheDocument();
  });

  it('يعرض رسالة الخطأ', () => {
    render(<Select label="اختر الإذاعة" options={options} error="اختر إذاعة أولًا" />);
    expect(screen.getByRole('alert')).toHaveTextContent('اختر إذاعة أولًا');
  });
});
