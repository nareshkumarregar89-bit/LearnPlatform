import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_SITE_CONFIG,
  getSiteConfig,
  getThemePreset,
  mergeSiteConfig,
} from '../services/siteConfigService';

const SiteConfigContext =
  (import.meta.env.DEV && globalThis.__LEARNPLATFORM_SITE_CONFIG_CONTEXT__) ||
  createContext(null);
if (import.meta.env.DEV) {
  globalThis.__LEARNPLATFORM_SITE_CONFIG_CONTEXT__ = SiteConfigContext;
}

export const SiteConfigProvider = ({ children }) => {
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);

  const refreshSiteConfig = useCallback(async () => {
    try {
      const loaded = await getSiteConfig();
      setSiteConfig(loaded);
    } catch (err) {
      console.warn('Site config load failed, using defaults:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteConfig();
  }, [refreshSiteConfig]);

  useEffect(() => {
    if (siteConfig?.brand?.name) {
      document.title = `${siteConfig.brand.name} - ${siteConfig.brand.tagline || 'Notes & Courses'}`;
    }
  }, [siteConfig?.brand?.name, siteConfig?.brand?.tagline]);

  const applySiteConfigLocally = useCallback((nextConfig) => {
    setSiteConfig(mergeSiteConfig(nextConfig));
  }, []);

  const themePreset = getThemePreset(siteConfig?.theme?.primaryColor);

  return (
    <SiteConfigContext.Provider
      value={{
        siteConfig,
        themePreset,
        loading,
        refreshSiteConfig,
        applySiteConfigLocally,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
};

export const useSiteConfig = () => {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error('useSiteConfig must be used within a SiteConfigProvider');
  }
  return ctx;
};

export default SiteConfigContext;
