import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getJson } from './api';
import { ShopConfig } from './models';

const NO_FEATURES: ShopConfig['features'] = { stockColumnOrder: false, topSellers: false, lateFees: false };

let request: Promise<ShopConfig> | null = null;

/** The shop config is loaded once and shared by every page. */
function loadConfig(): Promise<ShopConfig> {
  request ??= getJson<ShopConfig>('/api/config');
  return request;
}

const ConfigContext = createContext<ShopConfig | null>(null);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ShopConfig | null>(null);

  useEffect(() => {
    let active = true;
    loadConfig().then((value) => {
      if (active) setConfig(value);
    });
    return () => {
      active = false;
    };
  }, []);

  return <ConfigContext.Provider value={config}>{children}</ConfigContext.Provider>;
}

export function useConfig(): ShopConfig | null {
  return useContext(ConfigContext);
}

export function useFeatures(): ShopConfig['features'] {
  return useConfig()?.features ?? NO_FEATURES;
}
