import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ToastProvider, useToast } from '../Toast';

function Trigger() {
  const { toast } = useToast();
  return (
    <button
      type="button"
      onClick={() => toast({ title: 'تم الحفظ', tone: 'success', durationMs: 100 })}
    >
      احفظ
    </button>
  );
}

describe('Toast', () => {
  it('يعرض التنبيه عند استدعاء toast ويغلقه تلقائيًا', async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'احفظ' }));
    expect(screen.getByRole('status')).toHaveTextContent('تم الحفظ');
    await waitFor(
      () => {
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
      },
      { timeout: 5000 },
    );
  });

  it('يغلق التنبيه بزر الإغلاق', async () => {
    render(
      <ToastProvider dismissLabel="إغلاق التنبيه">
        <Trigger />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'احفظ' }));
    expect(screen.getByRole('status')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'إغلاق التنبيه' }));
    await waitFor(
      () => {
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
      },
      { timeout: 5000 },
    );
  });

  it('يرمي خطأً خارج المزوّد', () => {
    function Outside() {
      useToast();
      return null;
    }
    expect(() => render(<Outside />)).toThrow('useToast يجب أن يُستخدم داخل ToastProvider');
  });
});
