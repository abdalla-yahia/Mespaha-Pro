import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button';

describe('Button', () => {
  it('يعرض النص ويستدعي onClick عند النقر', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>حفظ</Button>);
    const button = screen.getByRole('button', { name: 'حفظ' });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('يعطّل النقر أثناء التحميل ويعلن الانشغال', () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} isLoading>
        حفظ
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'حفظ' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('يعطّل النقر عند disabled', () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        حفظ
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'حفظ' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('يطبّق variant الخطر على زر الحذف', () => {
    render(<Button variant="danger">حذف</Button>);
    const button = screen.getByRole('button', { name: 'حذف' });
    expect(button.className).toContain('bg-danger');
  });

  it('يملأ العرض مع fullWidth', () => {
    render(<Button fullWidth>حفظ</Button>);
    expect(screen.getByRole('button', { name: 'حفظ' }).className).toContain('w-full');
  });
});
