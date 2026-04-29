// CSV Document Generator
// Generates spreadsheet-compatible tracking documentation

import { TrackingEvent } from '../figma/types';

/**
 * Escape a CSV cell value (handle commas, quotes, newlines)
 */
function escapeCell(value: string | number | boolean): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function row(cells: (string | number | boolean)[]): string {
  return cells.map(escapeCell).join(',');
}

/**
 * Generate a flat CSV of all tracking events (one row per event)
 */
export function generateCSV(
  events: TrackingEvent[],
  metadata: { fileName: string; figmaUrl: string; generatedAt: Date }
): string {
  const lines: string[] = [];

  // Header row
  lines.push(
    row([
      '#',
      'Screen',
      'Element Name',
      'Event Name',
      'Trigger',
      'Priority',
      'Properties (keys)',
      'Required Properties',
      'Property Count',
      'Is Customized',
      'Confidence Score',
      'Element Category',
    ])
  );

  for (const event of events) {
    const propKeys = event.properties.map((p) => p.key).join(' | ');
    const requiredKeys = event.properties
      .filter((p) => p.required)
      .map((p) => p.key)
      .join(' | ');

    lines.push(
      row([
        event.index,
        event.screenName,
        event.elementName,
        event.eventName,
        event.trigger,
        event.priority,
        propKeys,
        requiredKeys,
        event.properties.length,
        event.isCustomized ? 'Yes' : 'No',
        `${(event.interactiveElement.confidenceScore * 100).toFixed(0)}%`,
        event.interactiveElement.elementCategory,
      ])
    );
  }

  return lines.join('\n');
}

/**
 * Generate a detailed CSV with one row per property (normalized form)
 */
export function generateDetailedCSV(
  events: TrackingEvent[],
  metadata: { fileName: string; figmaUrl: string; generatedAt: Date }
): string {
  const lines: string[] = [];

  // Header row
  lines.push(
    row([
      'Event #',
      'Screen',
      'Event Name',
      'Trigger',
      'Priority',
      'Property Key',
      'Property Type',
      'Required',
      'Property Description',
    ])
  );

  for (const event of events) {
    if (event.properties.length === 0) {
      lines.push(
        row([
          event.index,
          event.screenName,
          event.eventName,
          event.trigger,
          event.priority,
          '—',
          '—',
          '—',
          '—',
        ])
      );
    } else {
      for (const prop of event.properties) {
        lines.push(
          row([
            event.index,
            event.screenName,
            event.eventName,
            event.trigger,
            event.priority,
            prop.key,
            prop.type,
            prop.required ? 'Yes' : 'No',
            prop.description,
          ])
        );
      }
    }
  }

  return lines.join('\n');
}
