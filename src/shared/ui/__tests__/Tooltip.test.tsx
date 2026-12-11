import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Tooltip } from '../Tooltip';

describe('Tooltip', () => {
  it('يظهر المحتوى عند التحويم ويخفيه عند مغادرة التركيز', async () => {
    render(
      <Tooltip content="عدد التسبيحات اليوم" delayDuration={0}>
        <button type="button">عدّاد</button>
      </Tooltip>,
    );
    expect(screen.queryByText('عدد التسبيحات اليوم')).not.toBeInTheDocument();
    // Radix Tooltip يفتح على pointermove (لا mouseenter) ويتجاهل اللمس.
    const button = screen.getByRole('button', { name: 'عدّاد' });
    fireEvent.pointerMove(button, { pointerType: 'mouse' });
    await waitFor(() => {
      expect(screen.getByText('عدد التسبيحات اليوم')).toBeInTheDocument();
    });
    // إغلاق التلميح بالتحويم وحده لا يُختبر في jsdom: منطقة السماح
    // (grace area) تعتمد على getBoundingClientRect وهي صفرية هناك،
    // فيبقى التلميح مفتوحًا رغم المغادرة — سلوك حقيقي سليم في المتصفح.
    // هنا نختبر مسار الإغلاق الواقعي الآخر: مغادرة التركيز.
    fireEvent.blur(button);
    await waitFor(() => {
      expect(screen.queryByText('عدد التسبيحات اليوم')).not.toBeInTheDocument();
    });
  });

  it('يظهر عند التركيز بلوحة المفاتيح', async () => {
    render(
      <Tooltip content="عدد التسبيحات اليوم" delayDuration={0}>
        <button type="button">عدّاد</button>
      </Tooltip>,
    );
    fireEvent.focus(screen.getByRole('button', { name: 'عدّاد' }));
    await waitFor(() => {
      expect(screen.getByText('عدد التسبيحات اليوم')).toBeInTheDocument();
    });
  });
});
