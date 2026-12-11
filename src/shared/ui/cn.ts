import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * يدمج أصناف Tailwind الشرطية ويحلّ التعارضات (الأخير يفوز).
 * كل المكوّنات تستخدم هذه الدالة — لا `clsx` ولا `tailwind-merge` مباشرة.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
