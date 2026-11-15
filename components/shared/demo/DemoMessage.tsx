'use client';

import type { FC } from 'react';
import type { DemoOutputConfig } from '@/lib/demo/types';
import { BRAND_MESSAGE } from '@/lib/config/colors';

// Disclaimer component shown at bottom of chat
interface DemoDisclaimerProps {
  config: DemoOutputConfig;
}

export const DemoDisclaimer: FC<DemoDisclaimerProps> = ({ config }) => {
  if (!config.showDisclaimer || !config.disclaimerText) return null;

  const colors = BRAND_MESSAGE;

  return (
    <div className={`${colors.bg} ${colors.border} border rounded-lg p-3 text-xs text-gray-600`}>
      <div className="flex items-start gap-2">
        <svg
          className="w-4 h-4 flex-shrink-0 mt-0.5 text-gray-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p>{config.disclaimerText}</p>
      </div>
    </div>
  );
};
