'use client';

import { styles } from './WidgetToggle.styles';

interface WidgetToggleProps {
  label: string;
  description: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

export function WidgetToggle({ label, description, enabled, onChange }: WidgetToggleProps) {
  return (
    <div className={styles.row}>
      <div className={styles.info}>
        <span className={styles.label}>{label}</span>
        <span className={styles.description}>{description}</span>
      </div>
      <button
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`${styles.switchTrack} ${enabled ? styles.switchTrackOn : styles.switchTrackOff}`}
      >
        <span className={`${styles.switchThumb} ${enabled ? styles.switchThumbOn : styles.switchThumbOff}`} />
      </button>
    </div>
  );
}
