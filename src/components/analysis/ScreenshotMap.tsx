'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { TrackingEvent } from '@/lib/figma/types';
import styles from './ScreenshotMap.module.css';

interface Props {
  events: TrackingEvent[];
  frameImageUrl?: string;    // from Figma Images API
  frameName: string;
  frameWidth?: number;       // original Figma frame width in px
  frameHeight?: number;
  onEventClick?: (eventId: string) => void;
  activeEventId?: string | null;
}

interface MarkerPosition {
  event: TrackingEvent;
  xPct: number;   // percentage relative to frame
  yPct: number;
}

const PRIORITY_COLORS = { P0: '#ef4444', P1: '#f59e0b', P2: '#22c55e' };

export default function ScreenshotMap({
  events,
  frameImageUrl,
  frameName,
  frameWidth = 1440,
  frameHeight = 900,
  onEventClick,
  activeEventId,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [containerSize, setContainerSize] = useState({ w: 800, h: 500 });

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        const aspectRatio = frameHeight / frameWidth;
        setContainerSize({ w: width, h: width * aspectRatio });
      }
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [frameWidth, frameHeight]);

  // Compute marker positions from interactiveElement.boundingBox
  const markers: MarkerPosition[] = useMemo(() => {
    return events.map(event => {
      const bbox = event.interactiveElement.boundingBox;

      if (bbox && frameWidth > 0 && frameHeight > 0) {
        const cx = bbox.x + bbox.width / 2;
        const cy = bbox.y + bbox.height / 2;
        return {
          event,
          xPct: Math.max(2, Math.min(98, (cx / frameWidth) * 100)),
          yPct: Math.max(2, Math.min(98, (cy / frameHeight) * 100)),
        };
      }

      // Fallback: distribute evenly in a grid
      const idx = events.indexOf(event);
      const cols = 8;
      return {
        event,
        xPct: 8 + (idx % cols) * 11,
        yPct: 8 + Math.floor(idx / cols) * 14,
      };
    });
  }, [events, frameWidth, frameHeight]);

  const priorityCounts = useMemo(() => ({
    P0: events.filter(e => e.priority === 'P0').length,
    P1: events.filter(e => e.priority === 'P1').length,
    P2: events.filter(e => e.priority === 'P2').length,
  }), [events]);

  return (
    <div className={styles.wrapper}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <span className={styles.frameName}>📱 {frameName}</span>
        <div className={styles.legend}>
          <span className={styles.legendItem} style={{ color: PRIORITY_COLORS.P0 }}>● P0 ({priorityCounts.P0})</span>
          <span className={styles.legendItem} style={{ color: PRIORITY_COLORS.P1 }}>● P1 ({priorityCounts.P1})</span>
          <span className={styles.legendItem} style={{ color: PRIORITY_COLORS.P2 }}>● P2 ({priorityCounts.P2})</span>
        </div>
      </div>

      {/* Map area */}
      <div
        ref={containerRef}
        className={styles.mapArea}
        style={{ paddingBottom: `${(frameHeight / frameWidth) * 100}%` }}
      >
        <div className={styles.mapInner}>
          {/* Background: Figma screenshot or placeholder */}
          {frameImageUrl ? (
            <img
              src={frameImageUrl}
              alt={`${frameName} screenshot`}
              className={`${styles.screenshot} ${imageLoaded ? styles.loaded : ''}`}
              onLoad={() => setImageLoaded(true)}
            />
          ) : (
            <div className={styles.placeholder}>
              <span className={styles.placeholderIcon}>🖼</span>
              <p className={styles.placeholderText}>
                Figma token required to load screenshot
              </p>
              <p className={styles.placeholderHint}>
                Events are mapped to approximate positions based on layer data
              </p>
            </div>
          )}

          {/* Grid overlay (subtle) */}
          <div className={styles.gridOverlay} />

          {/* Event markers */}
          {markers.map(({ event, xPct, yPct }) => {
            const color = PRIORITY_COLORS[event.priority];
            const isHovered = hoveredId === event.id;
            const isActive = activeEventId === event.id;

            return (
              <button
                key={event.id}
                className={`${styles.marker} ${isActive ? styles.markerActive : ''}`}
                style={{
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  borderColor: color,
                  boxShadow: isHovered || isActive
                    ? `0 0 0 3px ${color}40, 0 4px 12px rgba(0,0,0,0.4)`
                    : `0 2px 8px rgba(0,0,0,0.3)`,
                  transform: `translate(-50%, -50%) scale(${isHovered || isActive ? 1.2 : 1})`,
                  zIndex: isHovered || isActive ? 10 : 1,
                }}
                onMouseEnter={() => setHoveredId(event.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onEventClick?.(event.id)}
                aria-label={event.eventName}
              >
                <span className={styles.markerDot} style={{ background: color }} />

                {/* Tooltip */}
                {isHovered && (
                  <div className={styles.tooltip}>
                    <code className={styles.tooltipEvent}>{event.eventName}</code>
                    <span className={styles.tooltipMeta}>{event.trigger} · {event.priority}</span>
                    {event.properties.length > 0 && (
                      <span className={styles.tooltipProps}>{event.properties.length} props</span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <div className={styles.summary}>
        <span className={styles.summaryText}>
          {events.length} events mapped · Click a marker to highlight in table
        </span>
      </div>
    </div>
  );
}
