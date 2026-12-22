import { useOfflineStatus } from '../utils/offline';

/** Two small marks beside the clock, for the speaker rather than the room.
 *
 *  ▸  READY: lights up once everything this step plays (reveals, clips, scenes) is over, so the
 *     next click won't cut an animation short (see frameSettled.ts).
 *  ✓  OFFLINE: «⇣ 42%» while the service worker is still downloading the deck, then ✓ once every
 *     file is cached and the talk no longer needs the network (see utils/offline.ts). Absent in dev. */
export function StatusMarks({ ready }: { ready: boolean }) {
  const offline = useOfflineStatus();
  const cached = offline !== null && offline.total > 0 && offline.done >= offline.total;
  return (
    <span className="status-marks">
      <span
        className={`status-marks__ready ${ready ? 'is-on' : ''}`}
        aria-label={ready ? 'Ready for the next click' : 'Still playing'}
        title={ready ? 'ready' : 'playing…'}
      >
        ▸
      </span>
      {offline && offline.total > 0 && (
        <span
          className={`status-marks__offline ${cached ? 'is-cached' : ''}`}
          title={cached ? 'cached: works without internet' : 'caching the deck for offline use'}
        >
          {cached ? '✓' : `⇣ ${Math.floor((offline.done / offline.total) * 100)}%`}
        </span>
      )}
    </span>
  );
}
