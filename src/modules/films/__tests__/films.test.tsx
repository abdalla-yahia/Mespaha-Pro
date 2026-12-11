import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FILM_FILES } from '../data/films';
import { buildFilmUrl, displayFilmTitle } from '../utils/filmUrl';
import { FilmsPage } from '../pages/FilmsPage';

describe('buildFilmUrl / displayFilmTitle', () => {
  it('encodes the trimmed file name onto the archive.org item URL', () => {
    expect(buildFilmUrl('  قصة سيدنا داود عليه السلام.mp4  ')).toBe(
      'https://dn720402.ca.archive.org/0/items/20200807_20200807_0118/' +
        encodeURIComponent('قصة سيدنا داود عليه السلام.mp4'),
    );
  });

  it('strips the .mp4 suffix for display', () => {
    expect(displayFilmTitle('قصة سيدنا داود عليه السلام.mp4')).toBe('قصة سيدنا داود عليه السلام');
  });

  it('lists the 43 legacy stories', () => {
    expect(FILM_FILES).toHaveLength(43);
    expect(new Set(FILM_FILES).size).toBe(43);
    for (const file of FILM_FILES) {
      expect(file).toBe(file.trim());
      expect(file.endsWith('.mp4')).toBe(true);
    }
  });
});

describe('FilmsPage', () => {
  it('shows an invitation before any film is chosen, then plays on select', () => {
    render(<FilmsPage />);
    expect(screen.getByRole('status')).toHaveTextContent('اختر قصة من القائمة');
    const select = screen.getByLabelText('اختر القصة');
    expect(select.querySelectorAll('option')).toHaveLength(44); // placeholder + 43
    fireEvent.change(select, { target: { value: FILM_FILES[0] } });
    const video = document.querySelector('video');
    expect(video?.getAttribute('src')).toBe(buildFilmUrl(FILM_FILES[0] ?? ''));
  });

  it('shows a visible error message when the video fails to load', () => {
    render(<FilmsPage />);
    const select = screen.getByLabelText('اختر القصة');
    fireEvent.change(select, { target: { value: FILM_FILES[1] } });
    const video = document.querySelector('video');
    expect(video).not.toBeNull();
    fireEvent.error(video as HTMLVideoElement);
    expect(screen.getByRole('alert')).toHaveTextContent('تعذّر تحميل هذه القصة');
  });

  it('clears the error when another film is selected', () => {
    render(<FilmsPage />);
    const select = screen.getByLabelText('اختر القصة');
    fireEvent.change(select, { target: { value: FILM_FILES[1] } });
    fireEvent.error(document.querySelector('video') as HTMLVideoElement);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    fireEvent.change(select, { target: { value: FILM_FILES[2] } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('renders the English title when locale is en', () => {
    render(<FilmsPage locale="en" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Quran Stories');
  });
});
