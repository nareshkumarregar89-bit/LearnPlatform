import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Maximize,
  Minimize,
  ZoomIn,
  ZoomOut,
  Moon,
  Sun,
  Lock,
  AlertTriangle,
  FileWarning,
} from 'lucide-react';
import Button from '../common/Button';
import { extractDriveFileId, sanitizeHttpsUrl } from '../../utils/googleDrive';

/**
 * Secure In-App Google Drive PDF Reader
 * Built-in Anti-Piracy Protections:
 * 1. Google Drive Pop-Out Button Shield (blocks opening the raw Drive link in a new tab)
 * 2. Right-Click / Context Menu Interception
 * 3. CSS user-select: none (prevents text extraction)
 * 4. Keyboard shortcut blocking (Ctrl+P Print, Ctrl+S Save, Ctrl+U Source)
 * 5. Interactive Dark / Light Reading Mode, Zoom, and Fullscreen
 */
export const SecurePdfReader = ({ note, isAdmin = false, editPath = '' }) => {
  const [fullscreen, setFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [securityWarning, setSecurityWarning] = useState(null);
  const containerRef = useRef(null);

  // Keyboard shortcut blockers (Ctrl+P, Ctrl+S, Ctrl+U)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (cmdOrCtrl && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        triggerSecurityNotice('Printing is disabled for copyrighted study material.');
        return;
      }

      if (cmdOrCtrl && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        triggerSecurityNotice('Document saving is restricted to secure in-app reading.');
        return;
      }

      if (cmdOrCtrl && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
      }
    };

    const handleContextMenu = (e) => {
      e.preventDefault();
      triggerSecurityNotice('Right-click context menu is restricted in secure reader.');
    };

    window.addEventListener('keydown', handleKeyDown);
    const container = containerRef.current;
    if (container) {
      container.addEventListener('contextmenu', handleContextMenu);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (container) {
        container.removeEventListener('contextmenu', handleContextMenu);
      }
    };
  }, []);

  const triggerSecurityNotice = (message) => {
    setSecurityWarning(message);
    setTimeout(() => {
      setSecurityWarning(null);
    }, 4000);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
      setFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setFullscreen(false);
    }
  };

  // Google Drive minimal embed URL (or verified https:// fallback)
  const fileId = extractDriveFileId(note?.driveUrl);
  const embedUrl = fileId
    ? `https://drive.google.com/file/d/${fileId}/preview?rm=minimal`
    : sanitizeHttpsUrl(note?.previewUrl) || sanitizeHttpsUrl(note?.driveUrl);

  return (
    <div
      ref={containerRef}
      className={`relative rounded-2xl overflow-hidden border transition-colors select-none ${
        isDarkMode
          ? 'bg-slate-950 border-slate-800 text-slate-100'
          : 'bg-slate-900 border-slate-700 text-slate-200'
      } ${fullscreen ? 'fixed inset-0 z-50 rounded-none border-0' : 'w-full shadow-2xl'}`}
      style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
    >
      {/* Top Reader Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 text-xs text-slate-300">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
            <span className="font-bold text-white tracking-wide truncate max-w-xs sm:max-w-md">
              {note?.title}
            </span>
            {note?.pages && (
              <>
                <span className="hidden sm:inline text-slate-500">•</span>
                <span className="text-[11px] text-emerald-400 font-medium">
                  {note.pages} Pages
                </span>
              </>
            )}
          </div>
        </div>

        {/* Reader Controls Toolbar */}
        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(80, z - 10))}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-mono px-1 text-slate-400 min-w-[40px] text-center">
            {zoomLevel}%
          </span>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(140, z + 10))}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <span className="text-slate-700">|</span>

          <button
            type="button"
            onClick={() => setIsDarkMode((d) => !d)}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title={isDarkMode ? 'Switch to Normal Mode' : 'Switch to Dark Reading Mode'}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title={fullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {fullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Floating Temporary Warning Banner */}
      {securityWarning && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-40 bg-red-600/95 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xl flex items-center gap-2 backdrop-blur-sm animate-bounce">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{securityWarning}</span>
        </div>
      )}

      {/* Main Google Drive PDF Container */}
      <div
        className="relative w-full overflow-hidden bg-slate-900"
        style={{ height: fullscreen ? 'calc(100vh - 84px)' : '740px' }}
      >
        {/* Google Drive Pop-Out Shield: blocks clicking the top-right Drive pop-out button */}
        {embedUrl && (
          <button
            type="button"
            onClick={() =>
              triggerSecurityNotice('External Google Drive pop-out is disabled to protect content.')
            }
            aria-label="Protected document viewer"
            className="absolute top-2 right-2 z-30 w-12 h-12 rounded-lg bg-slate-900/90 border border-slate-700/80 flex items-center justify-center text-slate-400 hover:text-amber-400 cursor-not-allowed shadow-md"
            title="External link opening is restricted"
          >
            <Lock className="w-4 h-4" />
          </button>
        )}

        {/* Embedded Google Drive PDF Iframe */}
        <div
          className="w-full h-full flex items-center justify-center transition-transform origin-top"
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: '50% 0%' }}
        >
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={`Protected PDF Reader - ${note?.title}`}
              className={`w-full h-full border-0 ${
                isDarkMode ? 'invert-[0.9] hue-rotate-180 contrast-125' : ''
              }`}
              allow="autoplay"
              sandbox="allow-scripts allow-same-origin allow-forms"
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center px-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-400">
                <FileWarning className="w-7 h-7" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 className="text-base font-bold text-white">
                  Google Drive PDF Link Not Attached Yet
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Paste your Google Drive PDF sharing link in the Admin Portal to display this note securely inside the reader.
                </p>
              </div>
              {isAdmin && editPath && (
                <Link to={editPath}>
                  <Button size="sm" variant="primary">
                    Attach Google Drive Link in Admin
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Status Notice Footer */}
      <div className="px-4 py-2 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            Protected In-App Reader • External Drive sharing, printing, and downloading are disabled.
          </span>
        </div>
      </div>
    </div>
  );
};

export default SecurePdfReader;
