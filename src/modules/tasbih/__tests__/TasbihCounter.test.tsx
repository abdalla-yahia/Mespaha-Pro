import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TasbihCounter } from '../components/TasbihCounter';
import { DhikrPhrases } from '../components/DhikrPhrases';
import { useTasbihStore } from '../store/tasbihStore';

/**
 * Component-level tests of the fixed button semantics through the real UI:
 * tap to count, save → restore, restore with nothing saved, "الذكر"
 * keeping the saved counts, reset only after dialog confirmation, and
 * phrase selection switching the saved count.
 * The singleton store is reset between tests; speech synthesis is absent
 * in jsdom, so phrase selection must not throw.
 */
describe('TasbihCounter', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useTasbihStore.setState({
      count: 0,
      currentDhikr: 'الذكر',
      saved: {},
      labelValue: 0,
      accent: null,
      restoreFailed: false,
    });
  });

  const counter = () => screen.getByRole('button', { name: 'عدّاد الذكر، اضغط للزيادة' });
  const clickCounter = (n: number) => {
    for (let i = 0; i < n; i++) fireEvent.click(counter());
  };
  const clickAction = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

  it('tapping the circle increments the displayed number', () => {
    render(<TasbihCounter />);
    expect(counter()).toHaveTextContent('0');
    clickCounter(3);
    expect(counter()).toHaveTextContent('3');
  });

  it('tapping the circle spawns a pulse ring (and a fresh one per tap)', () => {
    const { container } = render(<TasbihCounter />);
    expect(container.querySelector('.tasbih-ripple')).toBeNull();
    fireEvent.click(counter());
    expect(container.querySelectorAll('.tasbih-ripple')).toHaveLength(1);
    fireEvent.click(counter());
    expect(container.querySelectorAll('.tasbih-ripple')).toHaveLength(2);
    // The ring is decorative only: hidden from assistive tech and
    // the circle still holds just the number.
    expect(counter()).toHaveTextContent('2');
  });

  it('save then restore returns the saved count to the counter', () => {
    render(<TasbihCounter />);
    clickCounter(3);
    clickAction('حفظ');
    expect(counter()).toHaveTextContent('0');
    clickCounter(2);
    clickAction('استرجاع');
    expect(counter()).toHaveTextContent('3');
  });

  it('restore with nothing saved keeps the counter and shows a notice', () => {
    render(<TasbihCounter />);
    clickCounter(4);
    clickAction('استرجاع');
    expect(counter()).toHaveTextContent('4');
    expect(screen.getByRole('status')).toHaveTextContent('لا يوجد عدد محفوظ');
  });

  it('الذكر zeroes the display without touching the saved count', () => {
    render(<TasbihCounter />);
    clickCounter(5);
    clickAction('حفظ');
    clickAction('الذكر');
    expect(counter()).toHaveTextContent('0');
    clickAction('استرجاع');
    expect(counter()).toHaveTextContent('5');
  });

  it('reset asks for confirmation; cancel keeps the saved count', () => {
    render(<TasbihCounter />);
    clickCounter(2);
    clickAction('حفظ');
    clickAction('تصفير العداد');
    expect(screen.getByRole('dialog')).toHaveTextContent('هل أنت متأكد من تصفير العداد؟');
    fireEvent.click(screen.getByRole('button', { name: 'خروج' }));
    clickAction('استرجاع');
    expect(counter()).toHaveTextContent('2');
  });

  it('confirming the reset zeroes the counter and clears the saved count', () => {
    render(<TasbihCounter />);
    clickCounter(2);
    clickAction('حفظ');
    clickAction('تصفير العداد');
    fireEvent.click(screen.getByRole('button', { name: 'نعم' }));
    expect(counter()).toHaveTextContent('0');
    clickAction('استرجاع');
    expect(screen.getByRole('status')).toHaveTextContent('لا يوجد عدد محفوظ');
  });

  it('selecting a phrase switches the saved count (kept per phrase in the store)', () => {
    render(
      <>
        <TasbihCounter />
        <DhikrPhrases />
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'اللهُ أكبَرْ' }));
    expect(useTasbihStore.getState().labelValue).toBe(0);
    clickCounter(3);
    clickAction('حفظ');
    expect(useTasbihStore.getState().labelValue).toBe(3);
    fireEvent.click(screen.getByRole('button', { name: 'سُبْحَانَ اللهُ' }));
    expect(useTasbihStore.getState().labelValue).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'اللهُ أكبَرْ' }));
    expect(useTasbihStore.getState().labelValue).toBe(3);
    clickAction('استرجاع');
    expect(counter()).toHaveTextContent('3');
    expect(screen.getByRole('button', { name: 'اللهُ أكبَرْ' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('the circle holds only the number — no saved-count label is rendered', () => {
    render(<TasbihCounter />);
    clickCounter(3);
    clickAction('حفظ');
    // The saved count lives in the store and comes back via استرجاع;
    // nothing like "الذكر = 3" is shown anywhere in the component.
    expect(screen.queryByText(/=/)).toBeNull();
    expect(screen.queryByText('الذكر = 3')).toBeNull();
  });

  it('the circle is emerald with a thick gold ring and a white digit', () => {
    render(<TasbihCounter />);
    expect(counter()).toHaveClass('bg-primary', 'text-primary-on', 'border-gold');
    expect(counter()).toHaveClass('w-[min(350px,84vw)]');
  });
});
