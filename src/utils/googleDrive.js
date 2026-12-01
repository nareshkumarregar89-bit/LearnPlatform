/**
 * Google Drive Utilities
 * Facilitates using Google Drive as the cloud storage solution
 * for PDFs, study notes, and digital resources.
 */

/**
 * Extracts the unique Google Drive file ID from standard share links.
 * Supports multiple link variations:
 * - https://drive.google.com/file/d/{FILE_ID}/view?usp=sharing
 * - https://drive.google.com/file/d/{FILE_ID}/preview
 * - https://drive.google.com/open?id={FILE_ID}
 * - https://drive.google.com/uc?id={FILE_ID}
 * - https://docs.google.com/document/d/{FILE_ID}/edit
 * - Raw file ID strings (alphanumeric 20+ chars)
 * 
 * @param {string} url - Google Drive share link or ID
 * @returns {string|null} The extracted Google Drive file ID or null if invalid
 */
export const extractDriveFileId = (url) => {
  if (!url || typeof url !== 'string') return null;

  const trimmed = url.trim();

  // Pattern 1: /file/d/{id} or /d/{id} or /document/d/{id}
  const fileMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) return fileMatch[1];

  // Pattern 2: ?id={id} or &id={id}
  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (queryMatch && queryMatch[1]) return queryMatch[1];

  // Pattern 3: Raw file ID string (20-60 characters alphanumeric with dashes/underscores)
  if (/^[a-zA-Z0-9_-]{20,60}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
};

/**
 * Validates whether a given URL or string is a recognizable Google Drive file link.
 * 
 * @param {string} url - The URL to validate
 * @returns {boolean} True if a valid Google Drive file ID can be extracted
 */
export const isValidDriveUrl = (url) => {
  return Boolean(extractDriveFileId(url));
};

/**
 * Generates an instant, direct download link for a Google Drive file.
 * 
 * @param {string} urlOrId - Google Drive URL or File ID
 * @returns {string} Direct download URL or empty string if invalid
 */
export const getDriveDownloadUrl = (urlOrId) => {
  const fileId = extractDriveFileId(urlOrId);
  if (!fileId) return '';
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
};

/**
 * Generates an embeddable preview URL suitable for <iframe> or PDF viewer.
 * 
 * @param {string} urlOrId - Google Drive URL or File ID
 * @returns {string} Embeddable preview URL or empty string if invalid
 */
export const getDrivePreviewUrl = (urlOrId) => {
  const fileId = extractDriveFileId(urlOrId);
  if (!fileId) return '';
  return `https://drive.google.com/file/d/${fileId}/preview`;
};

/**
 * Generates an auto-generated thumbnail image URL for documents on Google Drive.
 * 
 * @param {string} urlOrId - Google Drive URL or File ID
 * @param {string} size - e.g. 'w400', 'w600'
 * @returns {string} Thumbnail image URL or empty string if invalid
 */
export const getDriveThumbnailUrl = (urlOrId, size = 'w400') => {
  const fileId = extractDriveFileId(urlOrId);
  if (!fileId) return '';
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=${size}`;
};

/**
 * Validate that a custom external URL uses strict https:// (blocks javascript:, data:, http://).
 */
export const sanitizeHttpsUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return parsed.href;
  } catch {
    return null;
  }
};
