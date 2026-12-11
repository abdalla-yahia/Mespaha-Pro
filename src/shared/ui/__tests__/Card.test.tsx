import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../Card';

describe('Card', () => {
  it('يعرض العنوان والوصف والمحتوى', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>مواقيت الصلاة</CardTitle>
          <CardDescription>القاهرة — اليوم</CardDescription>
        </CardHeader>
        <CardContent>
          <p>الفجر 05:06</p>
        </CardContent>
        <CardFooter>
          <span>تذييل</span>
        </CardFooter>
      </Card>,
    );
    expect(screen.getByRole('heading', { name: 'مواقيت الصلاة' })).toBeInTheDocument();
    expect(screen.getByText('القاهرة — اليوم')).toBeInTheDocument();
    expect(screen.getByText('الفجر 05:06')).toBeInTheDocument();
    expect(screen.getByText('تذييل')).toBeInTheDocument();
  });

  it('يطبّق variant المرتفع', () => {
    const { container } = render(
      <Card variant="raised">
        <CardContent>محتوى</CardContent>
      </Card>,
    );
    expect(container.firstChild).toHaveClass('bg-surface-raised');
  });

  it('الوضع المسطّح بلا حدود ولا ظل', () => {
    const { container } = render(
      <Card variant="flat">
        <CardContent>محتوى</CardContent>
      </Card>,
    );
    expect(container.firstChild).toHaveClass('shadow-none');
  });
});
