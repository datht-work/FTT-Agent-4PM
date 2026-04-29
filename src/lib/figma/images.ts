// Figma Images API
// Fetches frame thumbnail URLs from Figma's /images endpoint

const FIGMA_API_BASE = 'https://api.figma.com/v1';

export interface FrameImage {
  nodeId: string;
  url: string;
}

/**
 * Fetch image URLs for a list of node IDs from a Figma file.
 * Returns a map of nodeId → image URL.
 */
export async function fetchFrameImages(
  token: string,
  fileKey: string,
  nodeIds: string[],
  scale = 1,
  format: 'png' | 'jpg' | 'svg' = 'png'
): Promise<Map<string, string>> {
  if (nodeIds.length === 0) return new Map();

  const ids = nodeIds.join(',');
  const url = `${FIGMA_API_BASE}/images/${fileKey}?ids=${encodeURIComponent(ids)}&scale=${scale}&format=${format}`;

  const response = await fetch(url, {
    headers: { 'X-Figma-Token': token },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch Figma images: ${response.status}`);
  }

  const data = await response.json() as {
    err: string | null;
    images: Record<string, string | null>;
  };

  if (data.err) {
    throw new Error(`Figma images API error: ${data.err}`);
  }

  const result = new Map<string, string>();
  for (const [nodeId, imageUrl] of Object.entries(data.images)) {
    if (imageUrl) result.set(nodeId, imageUrl);
  }
  return result;
}

/**
 * Get the bounding box of a frame node from ParsedNode's rawNode
 */
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function getNodeBounds(rawNode: { absoluteBoundingBox?: BoundingBox }): BoundingBox | null {
  return rawNode.absoluteBoundingBox ?? null;
}
