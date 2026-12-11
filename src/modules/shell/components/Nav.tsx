import { NavLink } from 'react-router-dom';
import { NAV_ROUTES } from '@/config/routes';
import { THEME } from '../constants/theme';

export type NavProps = {
  /** Accessible label for the `<nav>`. */
  label: string;
  /** Link labels, keyed by route key (`home` / `moshaf` / `films`). */
  labels: Record<string, string>;
};

/** Main navigation — routes come from `config/routes.ts`, never literals. */
export function Nav({ label, labels }: NavProps) {
  return (
    <nav aria-label={label}>
      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'flex',
          gap: '0.25rem',
          flexWrap: 'wrap',
        }}
      >
        {NAV_ROUTES.map((route) => (
          <li key={route.key}>
            <NavLink
              to={route.path}
              style={({ isActive }) => ({
                display: 'inline-block',
                minHeight: 44,
                lineHeight: '44px',
                padding: '0 0.625rem',
                whiteSpace: 'nowrap',
                borderRadius: 8,
                color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.85)',
                // الأغمق يميّز الرابط النشط فوق خلفية الترويسة
                // الزمردي #0B5D3F (الزمردي نفسه صار لون الخلفية).
                background: isActive ? THEME.emeraldDark : 'transparent',
                textDecoration: 'none',
                fontWeight: isActive ? 700 : 400,
              })}
            >
              {labels[route.key] ?? route.key}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
