// JSON Schema Generator
// Generates a structured tracking taxonomy compatible with analytics platforms
// (Amplitude Data, Mixpanel Lexicon, Segment Protocols, Avo)

import { TrackingEvent, EventProperty, PriorityLevel } from '../figma/types';

// ─── Schema Types ─────────────────────────────────────────────────────────────

interface PropertySchema {
  type: string;
  description: string;
  required: boolean;
}

interface EventSchema {
  name: string;
  description: string;
  screen: string;
  trigger: string;
  priority: PriorityLevel;
  category: string;
  properties: Record<string, PropertySchema>;
  meta: {
    elementName: string;
    confidenceScore: number;
    isCustomized: boolean;
    generatedBy: string;
  };
}

interface TrackingTaxonomy {
  version: string;
  generatedAt: string;
  source: string;
  fileName: string;
  summary: {
    totalEvents: number;
    totalScreens: number;
    p0Count: number;
    p1Count: number;
    p2Count: number;
  };
  events: EventSchema[];
}

// ─── Amplitude-compatible schema ─────────────────────────────────────────────

interface AmplitudeEvent {
  event_type: string;
  description: string;
  category: string;
  event_properties: Array<{
    name: string;
    type: string;
    description: string;
    is_required: boolean;
  }>;
}

interface AmplitudeSchema {
  schema_version: string;
  events: AmplitudeEvent[];
}

// ─── Generators ───────────────────────────────────────────────────────────────

/**
 * Generate a generic JSON tracking taxonomy
 * Compatible with any platform that accepts JSON event definitions
 */
export function generateJSONSchema(
  events: TrackingEvent[],
  metadata: { fileName: string; figmaUrl: string; generatedAt: Date }
): string {
  const screens = new Set(events.map((e) => e.screenName));

  const taxonomy: TrackingTaxonomy = {
    version: '1.0',
    generatedAt: metadata.generatedAt.toISOString(),
    source: metadata.figmaUrl,
    fileName: metadata.fileName,
    summary: {
      totalEvents: events.length,
      totalScreens: screens.size,
      p0Count: events.filter((e) => e.priority === 'P0').length,
      p1Count: events.filter((e) => e.priority === 'P1').length,
      p2Count: events.filter((e) => e.priority === 'P2').length,
    },
    events: events.map((event) => buildEventSchema(event)),
  };

  return JSON.stringify(taxonomy, null, 2);
}

/**
 * Generate an Amplitude Data-compatible taxonomy
 * Can be used as reference when setting up Amplitude Data governance
 */
export function generateAmplitudeSchema(
  events: TrackingEvent[],
  metadata: { fileName: string; figmaUrl: string; generatedAt: Date }
): string {
  const schema: AmplitudeSchema = {
    schema_version: '1.0',
    events: events.map((event) => ({
      event_type: event.eventName,
      description: `Triggered on ${event.screenName} screen when user ${event.trigger}s ${event.elementName}`,
      category: event.interactiveElement.elementCategory,
      event_properties: event.properties.map((prop) => ({
        name: prop.key,
        type: mapPropertyType(prop.type),
        description: prop.description,
        is_required: prop.required,
      })),
    })),
  };

  return JSON.stringify(schema, null, 2);
}

/**
 * Generate a Segment Protocols-compatible tracking plan JSON
 */
export function generateSegmentSchema(
  events: TrackingEvent[],
  metadata: { fileName: string; figmaUrl: string; generatedAt: Date }
): string {
  const segmentPlan = {
    display_name: `${metadata.fileName} Tracking Plan`,
    rules: {
      events: events.map((event) => ({
        name: event.eventName,
        description: `[${event.priority}] ${event.screenName} — ${event.elementName}`,
        rules: {
          type: 'object',
          properties: {
            properties: {
              type: 'object',
              properties: buildSegmentProperties(event.properties),
              required: event.properties
                .filter((p) => p.required)
                .map((p) => p.key),
            },
          },
        },
      })),
    },
  };

  return JSON.stringify(segmentPlan, null, 2);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildEventSchema(event: TrackingEvent): EventSchema {
  const propsRecord: Record<string, PropertySchema> = {};
  for (const prop of event.properties) {
    propsRecord[prop.key] = {
      type: prop.type,
      description: prop.description,
      required: prop.required,
    };
  }

  return {
    name: event.eventName,
    description: `Triggered when user ${event.trigger}s "${event.elementName}" on ${event.screenName} screen`,
    screen: event.screenName,
    trigger: event.trigger,
    priority: event.priority,
    category: event.interactiveElement.elementCategory,
    properties: propsRecord,
    meta: {
      elementName: event.elementName,
      confidenceScore: event.interactiveElement.confidenceScore,
      isCustomized: event.isCustomized,
      generatedBy: 'FTT-Agent',
    },
  };
}

function buildSegmentProperties(
  properties: EventProperty[]
): Record<string, { type: string; description: string }> {
  const result: Record<string, { type: string; description: string }> = {};
  for (const prop of properties) {
    result[prop.key] = {
      type: mapPropertyType(prop.type),
      description: prop.description,
    };
  }
  return result;
}

function mapPropertyType(type: string): string {
  const typeMap: Record<string, string> = {
    string: 'string',
    number: 'number',
    boolean: 'boolean',
    object: 'object',
  };
  return typeMap[type] || 'string';
}
