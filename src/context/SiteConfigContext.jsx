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
      const appleTitleMeta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (appleTitleMeta) {
        appleTitleMeta.setAttribute('content', siteConfig.brand.name);
      }
    }
  }, [siteConfig?.brand?.name, siteConfig?.brand?.tagline]);

  useEffect(() => {
    const THEME_HEX = {
      indigo: '#4f46e5',
      blue: '#2563eb',
      emerald: '#059669',
      violet: '#7c3aed',
      rose: '#e11d48',
      amber: '#d97706',
      slate: '#0f172a',
    };
    const hex = THEME_HEX[siteConfig?.theme?.primaryColor] || '#4f46e5';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', hex);
    }
  }, [siteConfig?.theme?.primaryColor]);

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
