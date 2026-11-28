'use client';

import flagsmith, { IFlagsmith, IInitConfig } from '@flagsmith/flagsmith';

const FLAGSMITH_ENV_ID = process.env.NEXT_PUBLIC_FLAGSMITH_ENV_ID || 'YOUR_ENV_ID_HERE';

let isInitialized = false;

export function getFlagsmith(): IFlagsmith {
  if (typeof window === 'undefined') {
    // Server-side: return a mock for SSR
    return {
      init: () => Promise.resolve(),
      setContext: () => Promise.resolve(),
      updateContext: () => Promise.resolve(),
      getContext: () => ({} as any),
      getFlags: () => Promise.resolve(),
      getAllFlags: () => ({}),
      identify: () => Promise.resolve(),
      getState: () => ({} as any),
      setState: () => {},
      logout: () => Promise.resolve(),
      hasOnFlagsChanged: false,
      onFlagsChanged: () => () => {},
      getValue: () => undefined,
      hasFeature: () => false,
      getTrait: () => undefined,
      getAllTraits: () => ({}),
      setDefaultFlags: () => {},
      setDefaultTraits: () => {},
      removeTrait: () => Promise.resolve(),
      updateTrait: () => Promise.resolve(),
      clearTraits: () => Promise.resolve(),
      setTrait: () => Promise.resolve(),
      setTraits: () => Promise.resolve(),
      trackEvent: () => {},
      trackExposureEvent: () => {},
      getExperimentFlag: () => null,
      flushEvents: () => Promise.resolve(),
      close: () => Promise.resolve(),
      eventsEnabled: false,
      initialised: false,
    } as unknown as IFlagsmith;
  }

  if (!isInitialized) {
    const config: IInitConfig = {
      environmentID: FLAGSMITH_ENV_ID,
      cacheFlags: true,
      enableAnalytics: true,
      enableLogs: true,
      onChange: (_previousFlags, _params, _loadingState) => {
        console.log('[Flagsmith] Flags changed');
      },
    };
    flagsmith.init(config);
    isInitialized = true;
  }

  return flagsmith;
}

// Initialize and identify a user for experiment evaluation
export async function initExperiment() {
  const fs = getFlagsmith();
  // Generate or retrieve a stable user ID
  let userId = localStorage.getItem('flagsmith_user_id');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
    localStorage.setItem('flagsmith_user_id', userId);
  }
  await fs.identify(userId);
  return userId;
}

export async function identifyUser(userId: string, traits?: Record<string, unknown>) {
  const fs = getFlagsmith();
  await fs.identify(userId, traits as any);
}

export async function trackEvent(eventName: string, value?: number) {
  const fs = getFlagsmith();
  fs.trackEvent(eventName, { value });
}

export function getVariant(flagName: string): string | undefined {
  const fs = getFlagsmith();
  const flag = (fs as any).getValue(flagName);
  return flag as string | undefined;
}

export function isFeatureEnabled(flagName: string): boolean {
  const fs = getFlagsmith();
  return fs.hasFeature(flagName);
}