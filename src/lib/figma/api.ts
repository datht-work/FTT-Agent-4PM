// Figma REST API Client
// Handles URL parsing, API calls, and error handling

import { FigmaFileResponse } from './types';

const FIGMA_API_BASE = 'https://api.figma.com/v1';

/**
 * Parse a Figma URL to extract file key and optional node ID
 * Supports formats:
 *   - https://www.figma.com/design/<fileKey>/<fileName>?node-id=<nodeId>
 *   - https://www.figma.com/file/<fileKey>/<fileName>?node-id=<nodeId>
 *   - https://www.figma.com/proto/<fileKey>/...
 */
export function parseFigmaUrl(url: string): { fileKey: string; nodeId?: string } | null {
  try {
    const parsed = new URL(url.trim());

    if (!parsed.hostname.includes('figma.com')) {
      return null;
    }

    const pathParts = parsed.pathname.split('/').filter(Boolean);

    // Expected: ['design'|'file'|'proto', fileKey, ...]
    if (pathParts.length < 2) {
      return null;
    }

    const validPrefixes = ['design', 'file', 'proto', 'board'];
    if (!validPrefixes.includes(pathParts[0])) {
      return null;
    }

    const fileKey = pathParts[1];

    // Parse node-id from query params
    let nodeId = parsed.searchParams.get('node-id') || undefined;
    if (nodeId) {
      // Figma URLs use '-' in node IDs, API uses ':'
      nodeId = nodeId.replace('-', ':');
    }

    return { fileKey, nodeId };
  } catch {
    return null;
  }
}

/**
 * Validate a Figma URL format
 */
export function isValidFigmaUrl(url: string): boolean {
  return parseFigmaUrl(url) !== null;
}

/**
 * Fetch file nodes from Figma API
 * Uses GET /v1/files/:key/nodes when nodeIds provided
 * Falls back to GET /v1/files/:key for full file
 */
export async function fetchFileNodes(
  token: string,
  fileKey: string,
  nodeIds?: string[]
): Promise<FigmaFileResponse> {
  const headers = {
    'X-Figma-Token': token,
  };

  let url: string;

  if (nodeIds && nodeIds.length > 0) {
    const ids = nodeIds.join(',');
    url = `${FIGMA_API_BASE}/files/${fileKey}/nodes?ids=${encodeURIComponent(ids)}&depth=100`;
  } else {
    url = `${FIGMA_API_BASE}/files/${fileKey}?depth=100`;
  }

  const response = await fetchWithRetry(url, { headers });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const status = response.status;

    if (status === 403) {
      throw new FigmaApiError('Invalid or expired Figma token. Please check your Personal Access Token.', status);
    }
    if (status === 404) {
      throw new FigmaApiError('Figma file not found. Please check the URL.', status);
    }
    if (status === 429) {
      throw new FigmaApiError('Rate limited by Figma API. Please wait a moment and try again.', status);
    }

    throw new FigmaApiError(
      (errorData as { err?: string }).err || `Figma API error (${status})`,
      status
    );
  }

  return response.json();
}

/**
 * Fetch file metadata only (lightweight)
 */
export async function fetchFileMeta(
  token: string,
  fileKey: string
): Promise<{ name: string; lastModified: string; version: string }> {
  const headers = {
    'X-Figma-Token': token,
  };

  const url = `${FIGMA_API_BASE}/files/${fileKey}?depth=1`;
  const response = await fetchWithRetry(url, { headers });

  if (!response.ok) {
    throw new FigmaApiError('Failed to fetch file metadata', response.status);
  }

  const data = await response.json();
  return {
    name: data.name,
    lastModified: data.lastModified,
    version: data.version,
  };
}

/**
 * Test connection with a token
 */
export async function testConnection(token: string): Promise<boolean> {
  try {
    const headers = { 'X-Figma-Token': token };
    const response = await fetch(`${FIGMA_API_BASE}/me`, { headers });
    return response.ok;
  } catch {
    return false;
  }
}

// Retry logic with exponential backoff
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      // Don't retry on client errors (except rate limit)
      if (response.status !== 429 && response.status < 500) {
        return response;
      }

      // Rate limited or server error - retry with backoff
      if (attempt < maxRetries - 1) {
        const delay = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries - 1) {
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('Failed after retries');
}

// Custom error class for Figma API errors
export class FigmaApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'FigmaApiError';
    this.status = status;
  }
}
