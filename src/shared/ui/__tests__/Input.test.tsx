import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from '../Input';

describe('Input', () => {
  it('يربط التسمية بالحقل', () => {
    render(<Input label="اسم الموقع" />);
    expect(screen.getByLabelText('اسم الموقع')).toBeInTheDocument();
  });

  it('يعرض رسالة الخطأ ويربطها بـ aria-describedby ويعلنها', () => {
    render(<Input label="اسم الموقع" error="الاسم مطلوب" />);
    const input = screen.getByLabelText('اسم الموقع');
    const error = screen.getByRole('alert');
    expect(error).toHaveTextContent('الاسم مطلوب');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')).toContain(error.id);
  });

  it('يعرض النص المساعد عند عدم وجود خطأ', () => {
    render(<Input label="اسم الموقع" hint="مثال: يوتيوب" />);
    expect(screen.getByText('مثال: يوتيوب')).toBeInTheDocument();
  });

  it('يخفي النص المساعد عند وجود خطأ', () => {
    render(<Input label="اسم الموقع" hint="مثال: يوتيوب" error="الاسم مطلوب" />);
    expect(screen.queryByText('مثال: يوتيوب')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('الاسم مطلوب');
  });

  it('يمرّر القيمة والتغييرات', () => {
    const { rerender } = render(<Input label="اسم الموقع" value="أ" onChange={() => undefined} />);
    const input = screen.getByLabelText('اسم الموقع');
    expect(input).toHaveValue('أ');
    rerender(<Input label="اسم الموقع" value="ب" onChange={() => undefined} />);
    expect(input).toHaveValue('ب');
    fireEvent.change(input, { target: { value: 'ج' } });
  });

  it('يعطّل الحقل عند disabled', () => {
    render(<Input label="اسم الموقع" disabled />);
    expect(screen.getByLabelText('اسم الموقع')).toBeDisabled();
  });
});
