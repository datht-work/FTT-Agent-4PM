// Interactive Element Detector
// Multi-signal heuristic analysis to identify trackable UI elements

import { ParsedNode, InteractiveElement, DetectionSignal, ElementCategory } from '../figma/types';

// Name pattern matchers with categories
const NAME_PATTERNS: Array<{
  patterns: RegExp[];
  category: ElementCategory;
  weight: number;
}> = [
  {
    patterns: [/button/i, /\bbtn\b/i, /\bcta\b/i, /submit/i, /confirm/i, /cancel/i, /close/i, /save/i, /delete/i, /remove/i, /add/i, /create/i, /apply/i],
    category: 'button',
    weight: 0.9,
  },
  {
    patterns: [/input/i, /\bfield\b/i, /text[\s_-]?field/i, /textarea/i, /search[\s_-]?bar/i, /\bform[\s_-]?field\b/i],
    category: 'input',
    weight: 0.9,
  },
  {
    patterns: [/toggle/i, /switch/i, /checkbox/i, /\bradio\b/i, /check[\s_-]?box/i],
    category: 'toggle',
    weight: 0.9,
  },
  {
    patterns: [/\btab\b/i, /\bnav\b/i, /navbar/i, /navigation/i, /menu[\s_-]?item/i, /sidebar/i, /breadcrumb/i, /back[\s_-]?button/i],
    category: 'navigation',
    weight: 0.7,
  },
  {
    patterns: [/\bcard\b/i, /list[\s_-]?item/i, /\brow\b/i, /cell/i, /tile/i, /item/i],
    category: 'card',
    weight: 0.5,
  },
  {
    patterns: [/\blink\b/i, /\bhref\b/i, /anchor/i, /hyperlink/i, /\burl\b/i],
    category: 'link',
    weight: 0.7,
  },
  {
    patterns: [/dropdown/i, /select/i, /picker/i, /combobox/i, /combo[\s_-]?box/i, /popover/i],
    category: 'dropdown',
    weight: 0.8,
  },
  {
    patterns: [/modal/i, /dialog/i, /popup/i, /overlay/i, /bottom[\s_-]?sheet/i, /drawer/i, /toast/i, /snackbar/i, /alert/i],
    category: 'modal',
    weight: 0.6,
  },
  {
    patterns: [/\btab\b/i, /tab[\s_-]?bar/i, /tab[\s_-]?item/i, /segment/i, /segmented/i],
    category: 'tab',
    weight: 0.7,
  },
  {
    patterns: [/\bform\b/i, /login[\s_-]?form/i, /signup/i, /register/i],
    category: 'form',
    weight: 0.6,
  },
  {
    patterns: [/video/i, /audio/i, /player/i, /carousel/i, /slider/i, /gallery/i, /image[\s_-]?viewer/i],
    category: 'media',
    weight: 0.5,
  },
];

// Node types that are more likely interactive
const INTERACTIVE_NODE_TYPES = new Set(['INSTANCE', 'COMPONENT']);

// Names to exclude (typically decorative/structural)
const EXCLUDE_PATTERNS = [
  /^frame$/i,
  /^group$/i,
  /^auto[\s_-]?layout/i,
  /^container$/i,
  /^wrapper$/i,
  /^spacer$/i,
  /^divider$/i,
  /^separator$/i,
  /^background$/i,
  /^bg$/i,
  /^shadow$/i,
  /^overlay$/i,
  /^placeholder$/i,
  /^mask$/i,
  /^union$/i,
  /^subtract$/i,
  /^intersect$/i,
  /^exclude$/i,
  /^vector$/i,
  /^rectangle$/i,
  /^ellipse$/i,
  /^line$/i,
  /^star$/i,
  /^polygon$/i,
];

/**
 * Detect interactive elements from a flat list of parsed nodes
 */
export function detectInteractiveElements(nodes: ParsedNode[]): InteractiveElement[] {
  const elements: InteractiveElement[] = [];
  const seenIds = new Set<string>();

  for (const node of nodes) {
    // Skip invisible nodes
    if (!node.visible) continue;

    // Skip excluded names
    if (shouldExclude(node.name)) continue;

    // Collect detection signals
    const signals = collectSignals(node, nodes);

    // Calculate confidence score
    const confidence = calculateConfidence(signals);

    // Only include elements with sufficient confidence
    if (confidence >= 0.3) {
      // Prevent duplicates
      const uniqueKey = `${node.frameName}:${node.name}:${node.type}`;
      if (seenIds.has(uniqueKey)) continue;
      seenIds.add(uniqueKey);

      const category = determinePrimaryCategory(signals);

      elements.push({
        id: `el_${elements.length + 1}`,
        nodeId: node.id,
        name: node.name,
        type: node.type,
        frameName: node.frameName,
        parentName: node.parentName,
        detectionSignals: signals,
        confidenceScore: confidence,
        elementCategory: category,
        hasPrototypeInteraction: node.hasTransition,
        characters: node.characters,
        boundingBox: node.rawNode.absoluteBoundingBox,
      });
    }
  }

  // Sort by confidence (highest first)
  elements.sort((a, b) => b.confidenceScore - a.confidenceScore);

  return elements;
}

/**
 * Check if a node name should be excluded
 */
function shouldExclude(name: string): boolean {
  return EXCLUDE_PATTERNS.some(pattern => pattern.test(name.trim()));
}

/**
 * Collect all detection signals for a node
 */
function collectSignals(node: ParsedNode, allNodes: ParsedNode[]): DetectionSignal[] {
  const signals: DetectionSignal[] = [];

  // 1. Name pattern matching
  for (const { patterns, category, weight } of NAME_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(node.name)) {
        signals.push({
          type: 'name_match',
          weight,
          detail: `Name "${node.name}" matches ${category} pattern: ${pattern.source}`,
        });
        break; // Only one signal per category
      }
    }
  }

  // 2. Node type signal
  if (INTERACTIVE_NODE_TYPES.has(node.type)) {
    signals.push({
      type: 'type_match',
      weight: 0.3,
      detail: `Node type "${node.type}" is typically interactive`,
    });
  }

  // 3. Prototype transition signal
  if (node.hasTransition) {
    signals.push({
      type: 'transition',
      weight: 0.95,
      detail: `Has prototype transition to node "${node.transitionTarget}"`,
    });
  }

  // 4. Parent context signal
  if (node.parentName) {
    const parentIsInteractive = NAME_PATTERNS.some(({ patterns }) =>
      patterns.some(p => p.test(node.parentName!))
    );

    if (parentIsInteractive && node.type === 'TEXT') {
      // Text inside a button is minor — reduce its priority
      signals.push({
        type: 'parent_context',
        weight: 0.1,
        detail: `Text node inside interactive parent "${node.parentName}"`,
      });
    } else if (parentIsInteractive) {
      signals.push({
        type: 'parent_context',
        weight: 0.4,
        detail: `Inside interactive parent "${node.parentName}"`,
      });
    }
  }

  // 5. Component signal
  if (node.componentId) {
    const componentNode = allNodes.find(n => n.id === node.componentId);
    if (componentNode) {
      const componentIsInteractive = NAME_PATTERNS.some(({ patterns }) =>
        patterns.some(p => p.test(componentNode.name))
      );
      if (componentIsInteractive) {
        signals.push({
          type: 'component',
          weight: 0.7,
          detail: `Instance of component "${componentNode.name}"`,
        });
      }
    }
  }

  return signals;
}

/**
 * Calculate confidence score from signals
 */
function calculateConfidence(signals: DetectionSignal[]): number {
  if (signals.length === 0) return 0;

  // Use max signal weight as base, with diminishing returns for additional signals
  const weights = signals.map(s => s.weight).sort((a, b) => b - a);
  let confidence = weights[0];

  for (let i = 1; i < weights.length; i++) {
    // Each additional signal adds a diminishing boost
    confidence += weights[i] * 0.2 * Math.pow(0.5, i - 1);
  }

  return Math.min(confidence, 1);
}

/**
 * Determine the primary category from signals
 */
function determinePrimaryCategory(signals: DetectionSignal[]): ElementCategory {
  const nameSignals = signals.filter(s => s.type === 'name_match');

  if (nameSignals.length > 0) {
    // Find which category the highest-weight name signal belongs to
    const topSignal = nameSignals.sort((a, b) => b.weight - a.weight)[0];

    for (const { patterns, category } of NAME_PATTERNS) {
      for (const pattern of patterns) {
        if (topSignal.detail.includes(pattern.source)) {
          return category;
        }
      }
    }
  }

  // Default based on transition
  if (signals.some(s => s.type === 'transition')) {
    return 'button';
  }

  return 'other';
}

/**
 * Get screen context from a frame name
 */
export function detectScreenContext(frameName: string): string {
  const lower = frameName.toLowerCase();

  const contextMap: Record<string, string[]> = {
    'payment': ['payment', 'checkout', 'billing', 'purchase', 'order', 'cart'],
    'auth': ['login', 'signin', 'sign-in', 'sign_in', 'signup', 'sign-up', 'sign_up', 'register', 'registration', 'auth', 'forgot', 'reset-password'],
    'onboarding': ['onboarding', 'welcome', 'intro', 'tutorial', 'getting-started', 'walkthrough'],
    'search': ['search', 'find', 'explore', 'discover', 'browse'],
    'product': ['product', 'item', 'detail', 'listing', 'catalog', 'shop'],
    'settings': ['settings', 'preferences', 'config', 'configuration', 'account', 'profile'],
    'dashboard': ['dashboard', 'home', 'overview', 'summary', 'analytics'],
    'messaging': ['chat', 'message', 'inbox', 'notification', 'conversation'],
    'media': ['gallery', 'photo', 'video', 'camera', 'media', 'upload'],
    'social': ['feed', 'timeline', 'social', 'post', 'comment', 'share'],
  };

  for (const [context, keywords] of Object.entries(contextMap)) {
    if (keywords.some(keyword => lower.includes(keyword))) {
      return context;
    }
  }

  return 'general';
}
