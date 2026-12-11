import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { MAX_AUDIO_RETRIES } from '../constants/audioConstants';
import { useRareRecitations } from '../hooks/useRareRecitations';
import type { ReciterId } from '../types/audio.types';
import { createTranslator, type Locale } from '../utils/translate';
import { Button } from '@/shared/ui';
import { useLocale } from '@/shared/i18n';

const RECITERS: readonly ReciterId[] = ['menshawy', 'abdelbaset', 'tablawy'];

export type AudioSectionProps = {
  locale?: Locale;
};

/**
 * Public component of the audio module: the rare-recitations player.
 * One `<audio>` element, three reciter buttons, play/pause, next track,
 * volume, and a visible failure message after the retry budget is spent.
 * All user-facing strings come from the module's i18n files.
 */
export function AudioSection({ locale }: AudioSectionProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  const { audioRef, reciter, state, retriesLeft, selectReciter, retryFailed, togglePlay } =
    useRareRecitations();

  const trackLabel =
    state.status === 'idle'
      ? null
      : state.track.reciter === 'menshawy'
        ? t(`audio.menshawyCity.${state.track.label}`)
        : state.track.label;

  const statusText =
    state.status === 'playing'
      ? t('audio.status.playing')
      : state.status === 'paused'
        ? t('audio.status.paused')
        : state.status === 'failed'
          ? t('audio.messages.loadFailed')
          : state.status === 'loading'
            ? t('audio.status.loading')
            : t('audio.status.idle');

  return (
    <section aria-labelledby="audio-section-title">
      <h2 id="audio-section-title">{t('audio.title')}</h2>
      <p>{t('audio.subtitle')}</p>

      <div role="group" aria-label={t('audio.title')} className="flex flex-wrap gap-2">
        {RECITERS.map((id) => (
          <Button
            key={id}
            type="button"
            variant={reciter === id ? 'primary' : 'secondary'}
            aria-pressed={reciter === id}
            onClick={() => selectReciter(id)}
          >
            {t(`audio.reciters.${id}`)}
          </Button>
        ))}
      </div>

      {/*
        عنصر `<audio>` بلا مصدر يعرض في Chromium رسالة "Unable to play
        media" في مشغّله الأصلي قبل أي اختيار — مظهر خطأ بلا خطأ فعلي.
        لذلك تُخفى أدوات التحكم الأصلية في حالة الخمول (العنصر نفسه
        يبقى مركّبًا بلا `controls` فلا يرسم شيئًا ولا يطلق خطأ)، وتظهر
        فقط بعد اختيار قارئ؛ نص الحالة المحايد ("اختر قارئًا…") هو ما
        يراه المستخدم قبل الاختيار. منطق التشغيل بلا أي مساس.
      */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audioRef} controls={state.status !== 'idle'} preload="none" style={{ width: '100%' }} />

      <p role="status" aria-live="polite">
        {statusText}
        {trackLabel ? ` — ${trackLabel}` : ''}
      </p>

      {state.status !== 'idle' && state.status !== 'failed' && (
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={togglePlay}>
            {state.status === 'playing' ? t('audio.actions.pause') : t('audio.actions.play')}
          </Button>
          <Button type="button" variant="secondary" onClick={() => selectReciter(reciter)}>
            {t('audio.actions.next')}
          </Button>
        </div>
      )}

      {state.status === 'loading' && retriesLeft < MAX_AUDIO_RETRIES && (
        <p>{t('audio.messages.retriesLeft', { count: retriesLeft })}</p>
      )}

      {state.status === 'failed' && (
        <div role="alert" className="flex flex-wrap items-center gap-2">
          <p>{t('audio.messages.loadFailed')}</p>
          <Button type="button" variant="primary" onClick={retryFailed}>
            {t('audio.actions.retry')}
          </Button>
        </div>
      )}
    </section>
  );
}
