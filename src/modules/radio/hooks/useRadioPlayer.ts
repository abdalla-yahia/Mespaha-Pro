import { useCallback, useEffect, useRef, useState } from 'react';
import { loadFavorites, sortByFavorite, toggleFavorite } from '../services/radioFavorites';
import { loadVolume, saveVolume } from '../services/radioVolume';
import type { RadioPlayerState, RadioStation } from '../types/radio.types';

/**
 * Owns the radio player: one `<audio>` element, the current station,
 * play/pause, volume (persisted under the legacy `volume_audio` key) and
 * favourites (persisted in localStorage). A station load failure sets a
 * visible `failed` state — never silent.
 */
export function useRadioPlayer(stations: readonly RadioStation[]) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [station, setStation] = useState<RadioStation | null>(null);
  const [player, setPlayer] = useState<RadioPlayerState>({ status: 'idle' });
  const [volume, setVolumeState] = useState<number>(() => loadVolume(localStorage));
  const [muted, setMuted] = useState(false);
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(() =>
    loadFavorites(localStorage),
  );

  const orderedStations = sortByFavorite(stations, favorites);

  const selectStation = useCallback((next: RadioStation) => {
    setStation(next);
    setPlayer({ status: 'loading', station: next });
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = next.url;
    void audio.play()?.catch(() => {
      /* play() rejects on load failure; the error event reports it */
    });
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !station) return;
    if (audio.paused) void audio.play()?.catch(() => undefined);
    else audio.pause();
  }, [station]);

  const changeVolume = useCallback((next: number) => {
    setVolumeState(next);
    saveVolume(localStorage, next);
    const audio = audioRef.current;
    if (audio) audio.volume = next;
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const audio = audioRef.current;
      if (audio) audio.muted = !prev;
      return !prev;
    });
  }, []);

  const toggleStationFavorite = useCallback((stationUrl: string) => {
    setFavorites((prev) => toggleFavorite(localStorage, prev, stationUrl));
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    const onPlaying = () =>
      setPlayer((prev) =>
        'station' in prev ? { status: 'playing', station: prev.station } : prev,
      );
    const onPause = () =>
      setPlayer((prev) =>
        'station' in prev && prev.status === 'playing'
          ? { status: 'paused', station: prev.station }
          : prev,
      );
    const onError = () =>
      setPlayer((prev) => ('station' in prev ? { status: 'failed', station: prev.station } : prev));
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
    // Volume is applied imperatively above; listeners attach once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    audioRef,
    station,
    player,
    volume,
    muted,
    favorites,
    orderedStations,
    selectStation,
    togglePlay,
    changeVolume,
    toggleMute,
    toggleStationFavorite,
  };
}
