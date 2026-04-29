// Code Snippet Generator
// Template-based SDK code generation — no AI/LLM needed
// Supports: Amplitude, Mixpanel, Segment, GA4, PostHog, Generic

import { TrackingEvent } from '../figma/types';

export type SnippetPlatform =
  | 'amplitude'
  | 'mixpanel'
  | 'segment'
  | 'ga4'
  | 'posthog'
  | 'generic';

export interface PlatformConfig {
  id: SnippetPlatform;
  label: string;
  icon: string;
  language: 'typescript' | 'javascript';
  description: string;
  docsUrl: string;
}

export const SNIPPET_PLATFORMS: PlatformConfig[] = [
  {
    id: 'amplitude',
    label: 'Amplitude',
    icon: '⚡',
    language: 'typescript',
    description: 'Amplitude Browser SDK 2.x',
    docsUrl: 'https://www.docs.developers.amplitude.com/data/sdks/browser-2/',
  },
  {
    id: 'mixpanel',
    label: 'Mixpanel',
    icon: '🔮',
    language: 'typescript',
    description: 'Mixpanel Browser SDK',
    docsUrl: 'https://developer.mixpanel.com/docs/javascript-full-api-reference',
  },
  {
    id: 'segment',
    label: 'Segment',
    icon: '🔀',
    language: 'typescript',
    description: 'Segment Analytics.js 2.x',
    docsUrl: 'https://segment.com/docs/connections/sources/catalog/libraries/website/javascript/',
  },
  {
    id: 'ga4',
    label: 'Google Analytics 4',
    icon: '📈',
    language: 'javascript',
    description: 'Google Analytics 4 (gtag.js)',
    docsUrl: 'https://developers.google.com/analytics/devguides/collection/ga4/events',
  },
  {
    id: 'posthog',
    label: 'PostHog',
    icon: '🦔',
    language: 'typescript',
    description: 'PostHog JS SDK',
    docsUrl: 'https://posthog.com/docs/libraries/js',
  },
  {
    id: 'generic',
    label: 'Generic / Custom',
    icon: '🛠',
    language: 'typescript',
    description: 'Framework-agnostic wrapper function',
    docsUrl: '',
  },
];

// ─── Property comment helper ─────────────────────────────────────────────────

function buildPropsComment(event: TrackingEvent, indent = '  '): string {
  if (event.properties.length === 0) return '';
  const lines = event.properties.map(p => {
    const req = p.required ? '' : '?';
    return `${indent}// ${p.key}${req}: ${p.type} — ${p.description}`;
  });
  return lines.join('\n') + '\n';
}

function buildPropsObject(event: TrackingEvent, indent = '  '): string {
  if (event.properties.length === 0) return '{}';
  const lines = event.properties.map(p => {
    const typeComment = ` // ${p.type}${p.required ? '' : '?'}`;
    return `${indent}  ${p.key}: undefined,${typeComment}`;
  });
  return `{\n${lines.join('\n')}\n${indent}}`;
}

function buildGa4Params(event: TrackingEvent, indent = '  '): string {
  if (event.properties.length === 0) return '';
  const lines = event.properties.map(p => {
    const typeComment = ` // ${p.type}${p.required ? '' : '?'}`;
    return `${indent}  ${p.key}: undefined,${typeComment}`;
  });
  return `,\n${indent}{\n${lines.join('\n')}\n${indent}}`;
}

// ─── Per-platform snippet builders ───────────────────────────────────────────

function buildAmplitudeSnippet(event: TrackingEvent): string {
  const props = buildPropsObject(event, '');
  const hasProps = event.properties.length > 0;
  return [
    `// [${event.priority}] ${event.screenName} → ${event.elementName}`,
    `// Trigger: user ${event.trigger}s this element`,
    `import * as amplitude from '@amplitude/analytics-browser';`,
    ``,
    `amplitude.track('${event.eventName}'${hasProps ? `, ${props}` : ''});`,
  ].join('\n');
}

function buildMixpanelSnippet(event: TrackingEvent): string {
  const props = buildPropsObject(event, '');
  const hasProps = event.properties.length > 0;
  return [
    `// [${event.priority}] ${event.screenName} → ${event.elementName}`,
    `// Trigger: user ${event.trigger}s this element`,
    `import mixpanel from 'mixpanel-browser';`,
    ``,
    `mixpanel.track('${event.eventName}'${hasProps ? `, ${props}` : ''});`,
  ].join('\n');
}

function buildSegmentSnippet(event: TrackingEvent): string {
  const props = buildPropsObject(event, '');
  const hasProps = event.properties.length > 0;
  return [
    `// [${event.priority}] ${event.screenName} → ${event.elementName}`,
    `// Trigger: user ${event.trigger}s this element`,
    `import { Analytics } from '@segment/analytics-next';`,
    ``,
    `analytics.track('${event.eventName}'${hasProps ? `, ${props}` : ''});`,
  ].join('\n');
}

function buildGa4Snippet(event: TrackingEvent): string {
  // GA4 event names must be snake_case, max 40 chars
  const ga4Name = event.eventName
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_]/g, '')
    .toLowerCase()
    .slice(0, 40);
  const params = buildGa4Params(event, '');
  return [
    `// [${event.priority}] ${event.screenName} → ${event.elementName}`,
    `// Trigger: user ${event.trigger}s this element`,
    `// Note: GA4 event names must be snake_case, max 40 chars`,
    ``,
    `gtag('event', '${ga4Name}'${params});`,
  ].join('\n');
}

function buildPosthogSnippet(event: TrackingEvent): string {
  const props = buildPropsObject(event, '');
  const hasProps = event.properties.length > 0;
  return [
    `// [${event.priority}] ${event.screenName} → ${event.elementName}`,
    `// Trigger: user ${event.trigger}s this element`,
    `import posthog from 'posthog-js';`,
    ``,
    `posthog.capture('${event.eventName}'${hasProps ? `, ${props}` : ''});`,
  ].join('\n');
}

function buildGenericSnippet(event: TrackingEvent): string {
  const propsComment = buildPropsComment(event, '');
  const hasProps = event.properties.length > 0;
  return [
    `// [${event.priority}] ${event.screenName} → ${event.elementName}`,
    `// Trigger: user ${event.trigger}s this element`,
    ``,
    `// Generic tracking wrapper — replace with your analytics SDK`,
    `function track(eventName: string, properties?: Record<string, unknown>) {`,
    `  // TODO: implement with your analytics library`,
    `  console.log('[Track]', eventName, properties);`,
    `}`,
    ``,
    hasProps ? `// Properties:\n${propsComment}` : '',
    `track('${event.eventName}'${hasProps ? `, ${buildPropsObject(event, '')}` : ''});`,
  ].filter(l => l !== '').join('\n');
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Generate a code snippet for a single event on a given platform
 */
export function generateSnippet(event: TrackingEvent, platform: SnippetPlatform): string {
  switch (platform) {
    case 'amplitude': return buildAmplitudeSnippet(event);
    case 'mixpanel':  return buildMixpanelSnippet(event);
    case 'segment':   return buildSegmentSnippet(event);
    case 'ga4':       return buildGa4Snippet(event);
    case 'posthog':   return buildPosthogSnippet(event);
    case 'generic':   return buildGenericSnippet(event);
  }
}

/**
 * Generate a full implementation file for ALL events on a given platform
 */
export function generateFullSnippetFile(
  events: TrackingEvent[],
  platform: SnippetPlatform,
  meta: { fileName: string; generatedAt: Date }
): string {
  const cfg = SNIPPET_PLATFORMS.find(p => p.id === platform)!;
  const p0Events = events.filter(e => e.priority === 'P0');
  const p1Events = events.filter(e => e.priority === 'P1');
  const p2Events = events.filter(e => e.priority === 'P2');

  const header = [
    `/**`,
    ` * Tracking Implementation — ${meta.fileName}`,
    ` * Platform: ${cfg.label} (${cfg.description})`,
    ` * Generated by FTT-Agent on ${meta.generatedAt.toISOString()}`,
    ` * Total events: ${events.length} (P0: ${p0Events.length}, P1: ${p1Events.length}, P2: ${p2Events.length})`,
    ` * ${cfg.docsUrl ? `Docs: ${cfg.docsUrl}` : 'Replace TODO comments with actual values'}`,
    ` */`,
    ``,
  ].join('\n');

  const imports = buildImports(platform);

  const sections: string[] = [];

  if (p0Events.length > 0) {
    sections.push(`// ─── P0: Must-Have Events (implement before launch) ${'─'.repeat(20)}`);
    sections.push('');
    p0Events.forEach(e => {
      sections.push(buildEventFunction(e, platform));
      sections.push('');
    });
  }

  if (p1Events.length > 0) {
    sections.push(`// ─── P1: Should-Have Events ${'─'.repeat(40)}`);
    sections.push('');
    p1Events.forEach(e => {
      sections.push(buildEventFunction(e, platform));
      sections.push('');
    });
  }

  if (p2Events.length > 0) {
    sections.push(`// ─── P2: Nice-to-Have Events ${'─'.repeat(38)}`);
    sections.push('');
    p2Events.forEach(e => {
      sections.push(buildEventFunction(e, platform));
      sections.push('');
    });
  }

  return [header, imports, '', sections.join('\n')].join('\n');
}

function buildImports(platform: SnippetPlatform): string {
  switch (platform) {
    case 'amplitude': return `import * as amplitude from '@amplitude/analytics-browser';`;
    case 'mixpanel':  return `import mixpanel from 'mixpanel-browser';`;
    case 'segment':   return `import { Analytics } from '@segment/analytics-next';\ndeclare const analytics: Analytics;`;
    case 'ga4':       return `declare function gtag(command: string, eventName: string, params?: object): void;`;
    case 'posthog':   return `import posthog from 'posthog-js';`;
    case 'generic':   return `// Replace this with your analytics SDK import`;
  }
}

function buildEventFunction(event: TrackingEvent, platform: SnippetPlatform): string {
  // Convert event name to a valid function name: camelCase
  const fnName = 'track' + event.eventName
    .split(/\s+/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');

  const paramLines = event.properties.map(p => {
    const tsType = p.type === 'object' ? 'Record<string, unknown>' : p.type;
    const opt = p.required ? '' : '?';
    return `  ${p.key}${opt}: ${tsType}`;
  });

  const paramsStr = paramLines.length > 0
    ? `{\n${paramLines.join(',\n')}\n}`
    : '';

  const propsObj = buildPropsObject(event, '  ');

  const trackCall = buildTrackCall(event, platform, event.properties.length > 0 ? propsObj : undefined);

  const lines = [
    `/** [${event.priority}] Screen: ${event.screenName} | Trigger: ${event.trigger} */`,
    `export function ${fnName}(${paramsStr ? `params: ${paramsStr}` : ''}) {`,
    `  ${trackCall}`,
    `}`,
  ];

  return lines.join('\n');
}

function buildTrackCall(event: TrackingEvent, platform: SnippetPlatform, props?: string): string {
  const hasProps = event.properties.length > 0;
  const propsArg = hasProps ? ', params' : '';

  switch (platform) {
    case 'amplitude': return `amplitude.track('${event.eventName}'${propsArg});`;
    case 'mixpanel':  return `mixpanel.track('${event.eventName}'${propsArg});`;
    case 'segment':   return `analytics.track('${event.eventName}'${propsArg});`;
    case 'ga4': {
      const ga4Name = event.eventName.replace(/\s+/g, '_').toLowerCase().slice(0, 40);
      return `gtag('event', '${ga4Name}'${hasProps ? ', params' : ''});`;
    }
    case 'posthog':   return `posthog.capture('${event.eventName}'${propsArg});`;
    case 'generic':   return `track('${event.eventName}'${propsArg});`;
  }
}
