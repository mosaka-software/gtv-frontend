'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ReleaseType, CmsStrings } from '@guillotine/shared';
import { SelectDropdown } from '@/components/shared/SelectDropdown';

const RELEASE_TYPE_OPTIONS = CmsStrings.dropdownOptions.releaseTypes.map((o) => ({
  label: o.label,
  value: o.value as string,
}));

const INPUT_CLASS =
  'w-full rounded-lg border border-guillotine-border bg-guillotine-surface px-4 py-3 text-sm text-guillotine-text placeholder:text-guillotine-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-guillotine-accent focus:border-transparent transition-colors';

const LABEL_CLASS = 'block text-sm font-medium text-guillotine-text mb-1.5';

interface ReleaseConditionSectionProps {
  releaseType: ReleaseType;
  onReleaseTypeChange: (type: ReleaseType) => void;
  scheduledDate: string;
  onScheduledDateChange: (value: string) => void;
  fundraiseAmount: string;
  onFundraiseAmountChange: (value: string) => void;
}

/**
 * Release condition dropdown + animated conditional sub-fields.
 * Used on the create episode page and can be dropped into EditEpisodeModal
 * when that gains release type editing.
 */
export function ReleaseConditionSection({
  releaseType,
  onReleaseTypeChange,
  scheduledDate,
  onScheduledDateChange,
  fundraiseAmount,
  onFundraiseAmountChange,
}: ReleaseConditionSectionProps) {
  const handleFundraiseInput = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    const formatted =
      parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
    onFundraiseAmountChange(formatted);
  };

  return (
    <div className="space-y-4">
      <SelectDropdown
        label="Release Condition"
        value={releaseType}
        options={RELEASE_TYPE_OPTIONS}
        onChange={(v) => onReleaseTypeChange(v as ReleaseType)}
      />

      <AnimatePresence mode="wait">
        {releaseType === ReleaseType.DATE && (
          <motion.div
            key="date"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <label className={LABEL_CLASS}>Scheduled Release Date</label>
            <input
              type="datetime-local"
              className={INPUT_CLASS}
              value={scheduledDate}
              onChange={(e) => onScheduledDateChange(e.target.value)}
            />
          </motion.div>
        )}

        {releaseType === ReleaseType.FUNDRAISE && (
          <motion.div
            key="fundraise"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <label className={LABEL_CLASS}>Fundraising Goal (USD)</label>
            <input
              type="text"
              inputMode="decimal"
              className={INPUT_CLASS}
              placeholder="Enter dollar amount..."
              value={fundraiseAmount}
              onChange={(e) => handleFundraiseInput(e.target.value)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
