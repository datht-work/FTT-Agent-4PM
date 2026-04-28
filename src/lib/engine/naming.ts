// Event Name Generator
// Converts Figma layer names into standardized object_action event names

import { ElementCategory, InteractiveElement } from '../figma/types';

/**
 * Generate a standardized event name from an interactive element
 * Format: Object Action (Title Case)
 */
export function generateEventName(element: InteractiveElement, screenContext?: string): string {
  const objectName = toTitleCase(normalizeObjectName(element.name));
  const action = toTitleCase(getActionVerb(element.elementCategory));

  // Build: Object Action
  return `${objectName} ${action}`;
}

/**
 * Convert string to Title Case after normalizing
 */
export function toTitleCase(input: string): string {
  return toSnakeCase(input)
    .split('_')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Normalize a screen/frame name to snake_case
 */
function normalizeScreenName(name: string): string {
  return toSnakeCase(
    stripPrefixes(name)
      // Remove common frame suffixes
      .replace(/[\s_-]*(screen|page|view|frame|section|panel|layout|container)$/i, '')
      .trim()
  );
}

/**
 * Normalize an object/element name to snake_case
 */
function normalizeObjectName(name: string): string {
  let cleaned = stripPrefixes(name);

  // Remove element type keywords (they'll be implied by the action)
  cleaned = cleaned
    .replace(/^(button|btn|cta|icon|img|image|ic)[\s_-]*/i, '')
    .replace(/[\s_-]*(button|btn|cta)$/i, '')
    .trim();

  // Handle empty after stripping
  if (!cleaned) return 'element';

  return toSnakeCase(cleaned);
}

/**
 * Strip common layer name prefixes
 */
function stripPrefixes(name: string): string {
  return name
    // Remove numbering prefixes like "01.", "1 -", "#1"
    .replace(/^[#]?\d+[\s._-]+/, '')
    // Remove variant indicators like "Property=Value"
    .replace(/^[A-Za-z]+=\w+,?\s*/g, '')
    // Remove Figma auto-numbering
    .replace(/\s*\d+$/, '')
    .trim();
}

/**
 * Convert various naming formats to snake_case
 * Handles: CamelCase, PascalCase, kebab-case, spaces, mixed
 */
export function toSnakeCase(input: string): string {
  return input
    // Insert underscore before uppercase letters in camelCase/PascalCase
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    // Replace spaces, hyphens, dots with underscores
    .replace(/[\s\-\.\/\\]+/g, '_')
    // Remove non-alphanumeric characters (except underscore)
    .replace(/[^a-zA-Z0-9_]/g, '')
    // Collapse multiple underscores
    .replace(/_+/g, '_')
    // Remove leading/trailing underscores
    .replace(/^_|_$/g, '')
    // To lowercase
    .toLowerCase();
}

/**
 * Get the appropriate action verb for an element category
 */
function getActionVerb(category: ElementCategory): string {
  const actionMap: Record<ElementCategory, string> = {
    button: 'clicked',
    input: 'focused',
    toggle: 'toggled',
    navigation: 'clicked',
    card: 'clicked',
    link: 'clicked',
    dropdown: 'selected',
    modal: 'viewed',
    tab: 'selected',
    form: 'submitted',
    media: 'viewed',
    other: 'interacted',
  };

  return actionMap[category] || 'interacted';
}

/**
 * Get the trigger type for an element category
 */
export function getTriggerType(category: ElementCategory): string {
  const triggerMap: Record<ElementCategory, string> = {
    button: 'click',
    input: 'focus',
    toggle: 'toggle',
    navigation: 'click',
    card: 'click',
    link: 'click',
    dropdown: 'select',
    modal: 'view',
    tab: 'select',
    form: 'submit',
    media: 'view',
    other: 'click',
  };

  return triggerMap[category] || 'click';
}

/**
 * Suggest priority level based on element importance
 */
export function suggestPriority(element: InteractiveElement): 'P0' | 'P1' | 'P2' {
  // P0: Core conversion elements
  if (element.confidenceScore >= 0.8) {
    const p0Keywords = /submit|confirm|purchase|buy|pay|register|signup|login|checkout|add[\s_-]?to[\s_-]?cart/i;
    if (p0Keywords.test(element.name)) return 'P0';
  }

  // P0: Elements with prototype transitions (explicitly designed interactions)
  if (element.hasPrototypeInteraction && element.confidenceScore >= 0.7) {
    return 'P0';
  }

  // P1: High confidence interactive elements
  if (element.confidenceScore >= 0.6) return 'P1';

  // P2: Lower confidence / decorative interactions
  return 'P2';
}
