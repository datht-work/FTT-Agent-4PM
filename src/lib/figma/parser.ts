// Figma JSON Tree Parser
// Recursively traverses the Figma node tree and extracts structured data

import { FigmaNode, FigmaFileResponse, ParsedNode } from './types';

/**
 * Parse a Figma API response into a flat list of ParsedNodes
 */
export function parseFileResponse(response: FigmaFileResponse, targetNodeId?: string): ParsedNode[] {
  const results: ParsedNode[] = [];

  if (response.nodes) {
    // Response from /files/:key/nodes endpoint
    for (const nodeKey of Object.keys(response.nodes)) {
      const nodeData = response.nodes[nodeKey];
      if (nodeData?.document) {
        const parsed = traverseNode(nodeData.document, 0, undefined, undefined, nodeData.document.name);
        flattenTree(parsed, results);
      }
    }
  } else if (response.document) {
    // Response from /files/:key endpoint
    const document = response.document;

    if (targetNodeId) {
      // Find the specific node
      const targetNode = findNodeById(document, targetNodeId);
      if (targetNode) {
        const frameName = getFrameName(document, targetNodeId) || targetNode.name;
        const parsed = traverseNode(targetNode, 0, undefined, undefined, frameName);
        flattenTree(parsed, results);
      }
    } else {
      // Process all pages/canvases
      if (document.children) {
        for (const page of document.children) {
          if (page.children) {
            for (const frame of page.children) {
              const parsed = traverseNode(frame, 0, undefined, undefined, frame.name);
              flattenTree(parsed, results);
            }
          }
        }
      }
    }
  }

  return results;
}

/**
 * Recursively traverse a Figma node tree
 */
function traverseNode(
  node: FigmaNode,
  depth: number,
  parentId?: string,
  parentName?: string,
  frameName?: string
): ParsedNode {
  const currentFrameName = depth === 0 ? node.name : (frameName || node.name);

  const parsed: ParsedNode = {
    id: node.id,
    name: node.name,
    type: node.type,
    visible: node.visible !== false,
    depth,
    parentId,
    parentName,
    frameName: currentFrameName,
    hasTransition: !!node.transitionNodeID,
    transitionTarget: node.transitionNodeID,
    characters: node.characters,
    componentId: node.componentId,
    children: [],
    rawNode: node,
  };

  if (node.children && node.children.length > 0) {
    parsed.children = node.children.map(child =>
      traverseNode(child, depth + 1, node.id, node.name, currentFrameName)
    );
  }

  return parsed;
}

/**
 * Flatten a tree structure into a flat array
 */
function flattenTree(node: ParsedNode, results: ParsedNode[]): void {
  results.push(node);
  for (const child of node.children) {
    flattenTree(child, results);
  }
}

/**
 * Find a node by ID in the tree
 */
function findNodeById(node: FigmaNode, targetId: string): FigmaNode | null {
  if (node.id === targetId) {
    return node;
  }

  if (node.children) {
    for (const child of node.children) {
      const found = findNodeById(child, targetId);
      if (found) return found;
    }
  }

  return null;
}

/**
 * Get the top-level frame name for a given node ID
 */
function getFrameName(document: FigmaNode, targetId: string): string | null {
  if (!document.children) return null;

  for (const page of document.children) {
    if (!page.children) continue;
    for (const frame of page.children) {
      if (containsNodeId(frame, targetId)) {
        return frame.name;
      }
    }
  }

  return null;
}

/**
 * Check if a node tree contains a specific node ID
 */
function containsNodeId(node: FigmaNode, targetId: string): boolean {
  if (node.id === targetId) return true;
  if (node.children) {
    return node.children.some(child => containsNodeId(child, targetId));
  }
  return false;
}

/**
 * Extract all unique frame names from parsed nodes
 */
export function getUniqueFrameNames(nodes: ParsedNode[]): string[] {
  const frames = new Set<string>();
  for (const node of nodes) {
    if (node.frameName) {
      frames.add(node.frameName);
    }
  }
  return Array.from(frames);
}

/**
 * Build a tree structure from a flat list of nodes for a specific frame
 */
export function buildTreeForFrame(nodes: ParsedNode[], frameName: string): ParsedNode | null {
  const frameNodes = nodes.filter(n => n.frameName === frameName);
  if (frameNodes.length === 0) return null;

  const root = frameNodes.find(n => n.depth === 0);
  return root || null;
}
