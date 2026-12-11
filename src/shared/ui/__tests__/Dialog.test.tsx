import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from '../Dialog';

describe('Dialog', () => {
  it('لا يعرض شيئًا عند الإغلاق', () => {
    render(
      <Dialog open={false} onClose={() => undefined} title="إضافة موقع" closeLabel="إغلاق">
        <p>محتوى</p>
      </Dialog>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('يعرض العنوان والمحتوى عند الفتح', () => {
    render(
      <Dialog open onClose={() => undefined} title="إضافة موقع" closeLabel="إغلاق">
        <p>محتوى الحوار</p>
      </Dialog>,
    );
    expect(screen.getByRole('dialog', { name: 'إضافة موقع' })).toBeInTheDocument();
    expect(screen.getByText('محتوى الحوار')).toBeInTheDocument();
  });

  it('يغلق بزر الإغلاق', () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="إضافة موقع" closeLabel="إغلاق">
        <p>محتوى</p>
      </Dialog>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'إغلاق' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('يغلق بمفتاح Escape', () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="إضافة موقع" closeLabel="إغلاق">
        <p>محتوى</p>
      </Dialog>,
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('يعرض الوصف الوصولي عند تمريره', () => {
    render(
      <Dialog
        open
        onClose={() => undefined}
        title="إضافة موقع"
        description="أضف موقعًا جديدًا للشريط الجانبي"
        closeLabel="إغلاق"
      >
        <p>محتوى</p>
      </Dialog>,
    );
    expect(screen.getByText('أضف موقعًا جديدًا للشريط الجانبي')).toBeInTheDocument();
  });
});
