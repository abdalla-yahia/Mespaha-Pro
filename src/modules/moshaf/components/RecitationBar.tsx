/**
 * شريط التلاوة — اختيار القارئ، تشغيل/إيقاف، الآية الجارية، التكرار،
 * الصوت والكتم، ورسالة فشل واضحة مع زر إعادة محاولة (لا صمت عند الفشل).
 */
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { RECITERS } from '../constants/reciters';
import { MAX_AUDIO_RETRIES, REPEAT_MAX, REPEAT_MIN } from '../constants/moshaf';
import { SURA_INDEX } from '../data/suras';
import type { RecitationController } from '../types/moshaf.types';

export type RecitationBarProps = {
  recitation: RecitationController;
  indexLoading: boolean;
  t: (key: string, vars?: Record<string, string | number>) => string;
};

export function RecitationBar({ recitation, indexLoading, t }: RecitationBarProps) {
  const { status, currentAyah } = recitation;
  const isPlaying = status === 'playing' || status === 'loading';
  const suraName =
    currentAyah === null
      ? null
      : (SURA_INDEX[currentAyah.sura - 1]?.nameAr ?? String(currentAyah.sura));

  const statusText =
    status === 'loading'
      ? recitation.retriesLeft < MAX_AUDIO_RETRIES
        ? `${t('moshaf.recitation.loadingAudio')} (${t('moshaf.recitation.retriesLeft', { count: recitation.retriesLeft })})`
        : t('moshaf.recitation.loadingAudio')
      : status === 'playing'
        ? t('moshaf.recitation.currentAyah', {
            sura: suraName ?? '',
            ayah: currentAyah?.ayah ?? 0,
          })
        : status === 'paused'
          ? t('moshaf.recitation.pause')
          : status === 'failed'
            ? t('moshaf.recitation.audioFailed')
            : t('moshaf.recitation.notPlaying');

  return (
    <section className="moshaf-toolbar" aria-label={t('moshaf.recitation.title')}>
      <label htmlFor="moshaf-reciter">{t('moshaf.recitation.reciterLabel')}</label>
      <select
        id="moshaf-reciter"
        value={recitation.reciter.id}
        onChange={(event) => recitation.setReciterId(event.target.value)}
      >
        {RECITERS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.nameAr}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={recitation.togglePlay}
        disabled={!recitation.canPlay}
        aria-label={isPlaying ? t('moshaf.recitation.pause') : t('moshaf.recitation.play')}
      >
        {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        {isPlaying ? t('moshaf.recitation.pause') : t('moshaf.recitation.play')}
      </button>

      <p role="status" aria-live="polite">
        {indexLoading ? t('moshaf.recitation.loadingIndex') : statusText}
      </p>

      {status === 'failed' && (
        <button type="button" onClick={recitation.retry}>
          {t('moshaf.states.retry')}
        </button>
      )}

      <label htmlFor="moshaf-repeat">{t('moshaf.recitation.repeatLabel')}</label>
      <input
        id="moshaf-repeat"
        type="number"
        inputMode="numeric"
        min={REPEAT_MIN}
        max={REPEAT_MAX}
        value={recitation.repeat}
        onChange={(event) => recitation.setRepeat(Number(event.target.value))}
      />
      <span>{t('moshaf.recitation.repeatTimes')}</span>

      <label htmlFor="moshaf-volume">{t('moshaf.recitation.volumeLabel')}</label>
      <input
        id="moshaf-volume"
        type="range"
        min={0}
        max={1}
        step={0.1}
        value={recitation.volume}
        onChange={(event) => recitation.setVolume(Number(event.target.value))}
      />
      <button
        type="button"
        onClick={recitation.toggleMute}
        aria-pressed={recitation.muted}
        aria-label={recitation.muted ? t('moshaf.recitation.unmute') : t('moshaf.recitation.mute')}
      >
        {recitation.muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
      </button>
    </section>
  );
}
