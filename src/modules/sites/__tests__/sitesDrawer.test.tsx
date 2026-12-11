import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ToastProvider } from '@/shared/ui';
import '@/shared/i18n';
import { SitesDrawer } from '../components/SitesDrawer';

beforeEach(() => {
  window.localStorage.clear();
});

/** The drawer uses the shared toast, so tests render inside ToastProvider. */
function renderDrawer() {
  return render(
    <ToastProvider>
      <SitesDrawer />
    </ToastProvider>,
  );
}

describe('SitesDrawer — one tap, never two', () => {
  it('opens with a single click and closes with a single click', () => {
    renderDrawer();
    const toggle = screen.getByRole('button', { name: 'فتح درج المواقع' });
    const drawer = screen.getByLabelText('مواقعي');
    expect(drawer).toHaveAttribute('aria-hidden', 'true');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(drawer).toHaveAttribute('aria-hidden', 'false');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(drawer).toHaveAttribute('aria-hidden', 'true');
  });

  it('closes with Escape', () => {
    renderDrawer();
    const toggle = screen.getByRole('button', { name: 'فتح درج المواقع' });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('lists the seven built-in quick sites', () => {
    renderDrawer();
    fireEvent.click(screen.getByRole('button', { name: 'فتح درج المواقع' }));
    for (const name of ['Google', 'Chrome', 'YouTube', 'Facebook', 'X', 'Udemy', 'GitHub']) {
      expect(screen.getByRole('link', { name: `فتح ${name}` })).toHaveAttribute('target', '_blank');
    }
  });
});

describe('SitesDrawer — add-site form', () => {
  async function openForm() {
    renderDrawer();
    fireEvent.click(screen.getByRole('button', { name: 'فتح درج المواقع' }));
    fireEvent.click(screen.getByRole('button', { name: 'إضافة موقع' }));
    await screen.findByRole('dialog');
  }

  it('adds a valid site, normalizing a scheme-less URL, and persists it', async () => {
    await openForm();
    fireEvent.change(screen.getByLabelText('اسم الموقع'), { target: { value: 'موقعي' } });
    fireEvent.change(screen.getByLabelText('رابط الموقع'), { target: { value: 'mysite.example' } });
    fireEvent.click(screen.getByRole('button', { name: 'إضافة' }));

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'فتح موقعي' })).toHaveAttribute(
        'href',
        'https://mysite.example',
      );
    });
    expect(await screen.findByRole('status')).toHaveTextContent('أُضيف الموقع بنجاح');
    const stored = JSON.parse(window.localStorage.getItem('Sitees_added') ?? '[]') as Array<{
      url: string;
    }>;
    expect(stored).toHaveLength(1);
    expect(stored[0]?.url).toBe('https://mysite.example');
  });

  it('shows a field error for an empty name and keeps the dialog open', async () => {
    await openForm();
    fireEvent.change(screen.getByLabelText('رابط الموقع'), { target: { value: 'example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'إضافة' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('هذا الحقل مطلوب');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('rejects a duplicate URL with a toast, without adding a second tile', async () => {
    await openForm();
    fireEvent.change(screen.getByLabelText('اسم الموقع'), { target: { value: 'الأول' } });
    fireEvent.change(screen.getByLabelText('رابط الموقع'), { target: { value: 'dup.example' } });
    fireEvent.click(screen.getByRole('button', { name: 'إضافة' }));
    await screen.findByRole('link', { name: 'فتح الأول' });

    fireEvent.click(screen.getByRole('button', { name: 'إضافة موقع' }));
    await screen.findByRole('dialog');
    fireEvent.change(screen.getByLabelText('اسم الموقع'), { target: { value: 'الثاني' } });
    fireEvent.change(screen.getByLabelText('رابط الموقع'), { target: { value: 'dup.example' } });
    fireEvent.click(screen.getByRole('button', { name: 'إضافة' }));
    expect(await screen.findByText('هذا الموقع مضاف بالفعل')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'فتح الأول' })).toHaveLength(1);
    expect(screen.queryByRole('link', { name: 'فتح الثاني' })).toBeNull();
  });

  it('deletes a user site only after confirming in the dialog', async () => {
    await openForm();
    fireEvent.change(screen.getByLabelText('اسم الموقع'), { target: { value: 'للحذف' } });
    fireEvent.change(screen.getByLabelText('رابط الموقع'), { target: { value: 'del.example' } });
    fireEvent.click(screen.getByRole('button', { name: 'إضافة' }));
    await screen.findByRole('link', { name: 'فتح للحذف' });

    fireEvent.click(screen.getByRole('button', { name: 'حذف الموقع' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('للحذف');
    fireEvent.click(screen.getByRole('button', { name: 'حذف' }));
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'فتح للحذف' })).toBeNull();
    });
    expect(window.localStorage.getItem('Sitees_added')).toBe('[]');
  });
});
