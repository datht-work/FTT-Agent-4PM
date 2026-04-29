// Naming Convention Engine — configurable presets persisted in localStorage

import { InteractiveElement } from '../figma/types';

export type NamingFormat =
  | 'object_action'
  | 'snake_case'
  | 'camelCase'
  | 'SCREAMING_SNAKE'
  | 'screen_object_action';

export type NamingPreset = 'default' | 'amplitude' | 'mixpanel' | 'segment' | 'ga4' | 'custom';

export interface NamingConvention {
  preset: NamingPreset;
  format: NamingFormat;
  includeScreen: boolean;
  customPrefix?: string;
}

export const NAMING_PRESETS: Record<NamingPreset, NamingConvention> = {
  default:   { preset: 'default',   format: 'object_action',       includeScreen: false },
  amplitude: { preset: 'amplitude', format: 'object_action',       includeScreen: false },
  mixpanel:  { preset: 'mixpanel',  format: 'object_action',       includeScreen: false },
  segment:   { preset: 'segment',   format: 'object_action',       includeScreen: false },
  ga4:       { preset: 'ga4',       format: 'snake_case',          includeScreen: false },
  custom:    { preset: 'custom',    format: 'snake_case',          includeScreen: false },
};

export const PRESET_LABELS: Record<NamingPreset, string> = {
  default:   'Default (Object Action)',
  amplitude: 'Amplitude Style',
  mixpanel:  'Mixpanel Style',
  segment:   'Segment Style',
  ga4:       'GA4 Style (snake_case)',
  custom:    'Custom',
};

export const FORMAT_EXAMPLES: Record<NamingFormat, string> = {
  object_action:        '"Submit Button Clicked"',
  snake_case:           '"submit_button_clicked"',
  camelCase:            '"submitButtonClicked"',
  SCREAMING_SNAKE:      '"SUBMIT_BUTTON_CLICKED"',
  screen_object_action: '"checkout_submit_button_clicked"',
};

const STORAGE_KEY = 'ftt-naming-convention';

export function loadNamingConvention(): NamingConvention {
  if (typeof window === 'undefined') return NAMING_PRESETS.default;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored) as NamingConvention;
  } catch { /* ignore */ }
  return NAMING_PRESETS.default;
}

export function saveNamingConvention(convention: NamingConvention): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(convention)); } catch { /* ignore */ }
}

function tokenize(input: string): string[] {
  return input
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_\-./\\]+/g, ' ')
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .trim().split(/\s+/).filter(Boolean)
    .map(w => w.toLowerCase());
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function titleCase(words: string[]): string {
  return words.map(capitalize).join(' ');
}

export function applyNamingConvention(
  objectToken: string,
  actionToken: string,
  screenToken: string,
  convention: NamingConvention
): string {
  const { format, includeScreen, customPrefix = '' } = convention;
  const objectWords = tokenize(objectToken);
  const actionWords = tokenize(actionToken);
  const screenWords = tokenize(screenToken);

  switch (format) {
    case 'object_action': {
      const scr = includeScreen ? titleCase(screenWords) + ' ' : '';
      return customPrefix + scr + titleCase(objectWords) + ' ' + titleCase(actionWords);
    }
    case 'snake_case': {
      const parts = [...(includeScreen ? screenWords : []), ...objectWords, ...actionWords];
      return customPrefix + parts.join('_').toLowerCase();
    }
    case 'camelCase': {
      const parts = [...(includeScreen ? screenWords : []), ...objectWords, ...actionWords];
      return customPrefix + parts.map((w, i) => i === 0 ? w.toLowerCase() : capitalize(w)).join('');
    }
    case 'SCREAMING_SNAKE': {
      const parts = [...(includeScreen ? screenWords : []), ...objectWords, ...actionWords];
      return (customPrefix + parts.join('_')).toUpperCase();
    }
    case 'screen_object_action': {
      const parts = [...screenWords, ...objectWords, ...actionWords];
      return customPrefix + parts.join('_').toLowerCase();
    }
    default:
      return objectToken + ' ' + actionToken;
  }
}

export interface ValidationResult {
  isValid: boolean;
  warnings: string[];
}

export function validateEventName(name: string, convention: NamingConvention): ValidationResult {
  const warnings: string[] = [];
  if ((convention.format === 'snake_case' || convention.format === 'screen_object_action') && /\s/.test(name)) {
    warnings.push('Event name should not contain spaces in snake_case convention.');
  }
  if (convention.format === 'camelCase' && /[\s_]/.test(name)) {
    warnings.push('Event name should not contain spaces or underscores in camelCase.');
  }
  if (convention.preset === 'ga4' || convention.format === 'snake_case') {
    if (name.length > 40) warnings.push(`GA4 requires ≤ 40 chars. Current: ${name.length}`);
  }
  if (convention.customPrefix && !name.startsWith(convention.customPrefix)) {
    warnings.push(`Event name should start with prefix "${convention.customPrefix}".`);
  }
  return { isValid: warnings.length === 0, warnings };
}
