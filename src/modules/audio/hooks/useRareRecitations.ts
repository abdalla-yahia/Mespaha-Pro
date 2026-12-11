import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_RECITER, MAX_AUDIO_RETRIES } from '../constants/audioConstants';
import { pickRandomTrack } from '../services/archiveAudioService';
import { createRetryController } from '../services/retryController';
import type { AudioPlayerState, RareTrack, ReciterId } from '../types/audio.types';

/**
 * Owns the rare-recitations player: one `<audio>` element, the current
 * reciter, the current track, and the session retry budget.
 *
 * Behaviour ported from the legacy page (mespaha-review/js/app.js):
 * - autoplay / retry always stay on the CURRENT reciter, never jump back
 *   to Menshawy;
 * - a load failure picks another track from the same reciter, up to
 *   MAX_AUDIO_RETRIES per session, then stops with a visible failure state;
 * - the budget resets on a successful `playing` event or a manual pick.
 */
export function useRareRecitations() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const retryRef = useRef(createRetryController());
  const [reciter, setReciter] = useState<ReciterId>(DEFAULT_RECITER);
  const [state, setState] = useState<AudioPlayerState>({ status: 'idle' });
  const [failures, setFailures] = useState(0);

  const loadTrack = useCallback((track: RareTrack) => {
    setState({ status: 'loading', track });
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = track.url;
    void audio.play()?.catch(() => {
      /* play() rejects when the load itself fails; the error event handles it */
    });
  }, []);

  const playNext = useCallback((from: ReciterId) => loadTrack(pickRandomTrack(from)), [loadTrack]);

  const selectReciter = useCallback(
    (next: ReciterId) => {
      retryRef.current.reset();
      setFailures(0);
      setReciter(next);
      playNext(next);
    },
    [playNext],
  );

  const retryFailed = useCallback(() => {
    retryRef.current.reset();
    setFailures(0);
    playNext(reciter);
  }, [playNext, reciter]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play()?.catch(() => undefined);
    else audio.pause();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlaying = () => {
      retryRef.current.recordSuccess();
      setFailures(0);
      setState((prev) => ('track' in prev ? { status: 'playing', track: prev.track } : prev));
    };
    const onPause = () => {
      setState((prev) =>
        'track' in prev && prev.status === 'playing'
          ? { status: 'paused', track: prev.track }
          : prev,
      );
    };
    const onEnded = () => playNext(reciter);
    const onError = () => {
      const outcome = retryRef.current.recordFailure();
      setFailures(outcome.attempts);
      if (outcome.shouldRetry) {
        playNext(reciter);
      } else {
        setState((prev) =>
          'track' in prev
            ? { status: 'failed', track: prev.track, attempts: outcome.attempts }
            : prev,
        );
      }
    };
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [playNext, reciter]);

  return {
    audioRef,
    reciter,
    state,
    retriesLeft: MAX_AUDIO_RETRIES - failures,
    selectReciter,
    retryFailed,
    togglePlay,
  };
}
