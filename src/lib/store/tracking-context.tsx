'use client';

import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { AppState, AppAction, TrackingEvent, InteractiveElement, ParsedNode, TriggerType } from '../figma/types';
import { parseFigmaUrl, fetchFileNodes, fetchFileMeta } from '../figma/api';
import { parseFileResponse } from '../figma/parser';
import { detectInteractiveElements, detectScreenContext } from '../engine/detector';
import { generateEventName, getTriggerType, suggestPriority } from '../engine/naming';
import { suggestProperties } from '../engine/properties';
import { DEMO_FILE_RESPONSE, DEMO_FIGMA_URL } from '../demo/data';
import { saveSnapshot } from './history';

const initialState: AppState = {
  step: 'input',
  figmaToken: '',
  figmaUrl: '',
  fileKey: '',
  fileName: '',
  rawNodes: [],
  detectedElements: [],
  trackingEvents: [],
  analysisProgress: 0,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_TOKEN':
      return { ...state, figmaToken: action.payload };
    case 'SET_URL':
      return { ...state, figmaUrl: action.payload };
    case 'SET_FILE_INFO':
      return {
        ...state,
        fileKey: action.payload.fileKey,
        nodeId: action.payload.nodeId,
        fileName: action.payload.fileName,
      };
    case 'START_ANALYSIS':
      return { ...state, step: 'analyzing', error: undefined, analysisProgress: 0 };
    case 'SET_PROGRESS':
      return { ...state, analysisProgress: action.payload };
    case 'SET_RAW_NODES':
      return { ...state, rawNodes: action.payload };
    case 'SET_DETECTED_ELEMENTS':
      return { ...state, detectedElements: action.payload };
    case 'SET_TRACKING_EVENTS':
      return { ...state, trackingEvents: action.payload };
    case 'UPDATE_EVENT':
      return {
        ...state,
        trackingEvents: state.trackingEvents.map(e =>
          e.id === action.payload.id ? { ...e, ...action.payload.updates, isCustomized: true } : e
        ),
      };
    case 'RENAME_ALL_EVENTS':
      // Bulk rename from naming convention change — marks isCustomized on renamed events
      return {
        ...state,
        trackingEvents: state.trackingEvents.map(e => {
          const rename = action.payload.find(r => r.id === e.id);
          return rename ? { ...e, eventName: rename.eventName } : e;
        }),
      };
    case 'DELETE_EVENT':
      return {
        ...state,
        trackingEvents: state.trackingEvents
          .filter(e => e.id !== action.payload)
          .map((e, i) => ({ ...e, index: i + 1 })),
      };
    case 'SET_STEP':
      return { ...state, step: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, step: 'input' };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

interface TrackingContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  analyzeFile: () => Promise<void>;
  analyzeDemo: () => Promise<void>;
}

const TrackingContext = createContext<TrackingContextValue | null>(null);

export function TrackingProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const analyzeFile = useCallback(async () => {
    try {
      dispatch({ type: 'START_ANALYSIS' });

      // Parse the URL
      const parsed = parseFigmaUrl(state.figmaUrl);
      if (!parsed) {
        dispatch({ type: 'SET_ERROR', payload: 'Invalid Figma URL. Please check the format.' });
        return;
      }

      dispatch({ type: 'SET_PROGRESS', payload: 10 });

      // Fetch file metadata
      const meta = await fetchFileMeta(state.figmaToken, parsed.fileKey);
      dispatch({
        type: 'SET_FILE_INFO',
        payload: { fileKey: parsed.fileKey, nodeId: parsed.nodeId, fileName: meta.name },
      });

      dispatch({ type: 'SET_PROGRESS', payload: 30 });

      // Fetch file nodes
      const nodeIds = parsed.nodeId ? [parsed.nodeId] : undefined;
      const fileData = await fetchFileNodes(state.figmaToken, parsed.fileKey, nodeIds);

      dispatch({ type: 'SET_PROGRESS', payload: 50 });

      // Parse the node tree
      const parsedNodes: ParsedNode[] = parseFileResponse(fileData, parsed.nodeId);
      dispatch({ type: 'SET_RAW_NODES', payload: parsedNodes });

      dispatch({ type: 'SET_PROGRESS', payload: 70 });

      // Detect interactive elements
      const elements: InteractiveElement[] = detectInteractiveElements(parsedNodes);
      dispatch({ type: 'SET_DETECTED_ELEMENTS', payload: elements });

      dispatch({ type: 'SET_PROGRESS', payload: 85 });

      // Generate tracking events
      const events: TrackingEvent[] = elements.map((element, index) => {
        const screenContext = detectScreenContext(element.frameName);
        const eventName = generateEventName(element, undefined);
        const trigger = getTriggerType(element.elementCategory) as TriggerType;
        const priority = suggestPriority(element);
        const properties = suggestProperties(screenContext, element.elementCategory, element.name);

        return {
          id: `evt_${index + 1}`,
          index: index + 1,
          screenName: element.frameName,
          elementName: element.name,
          eventName,
          trigger,
          properties,
          priority,
          isCustomized: false,
          interactiveElement: element,
        };
      });

      dispatch({ type: 'SET_TRACKING_EVENTS', payload: events });
      dispatch({ type: 'SET_PROGRESS', payload: 100 });

      // Auto-save to local history
      try { saveSnapshot(meta.name, state.figmaUrl, events); } catch { /* ignore */ }

      // Brief delay for animation
      await new Promise(resolve => setTimeout(resolve, 500));
      dispatch({ type: 'SET_STEP', payload: 'audit' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unexpected error occurred';
      dispatch({ type: 'SET_ERROR', payload: message });
    }
  }, [state.figmaUrl, state.figmaToken]);

  const analyzeDemo = useCallback(async () => {
    try {
      dispatch({ type: 'START_ANALYSIS' });
      dispatch({ type: 'SET_URL', payload: DEMO_FIGMA_URL });

      // Simulate progress with delays
      dispatch({ type: 'SET_PROGRESS', payload: 10 });
      await new Promise(r => setTimeout(r, 400));

      dispatch({ type: 'SET_FILE_INFO', payload: { fileKey: 'demo123', fileName: DEMO_FILE_RESPONSE.name } });
      dispatch({ type: 'SET_PROGRESS', payload: 30 });
      await new Promise(r => setTimeout(r, 400));

      dispatch({ type: 'SET_PROGRESS', payload: 50 });
      await new Promise(r => setTimeout(r, 300));

      const parsedNodes: ParsedNode[] = parseFileResponse(DEMO_FILE_RESPONSE);
      dispatch({ type: 'SET_RAW_NODES', payload: parsedNodes });
      dispatch({ type: 'SET_PROGRESS', payload: 70 });
      await new Promise(r => setTimeout(r, 300));

      const elements: InteractiveElement[] = detectInteractiveElements(parsedNodes);
      dispatch({ type: 'SET_DETECTED_ELEMENTS', payload: elements });
      dispatch({ type: 'SET_PROGRESS', payload: 85 });
      await new Promise(r => setTimeout(r, 300));

      const events: TrackingEvent[] = elements.map((element, index) => {
        const screenContext = detectScreenContext(element.frameName);
        const eventName = generateEventName(element, undefined);
        const trigger = getTriggerType(element.elementCategory) as TriggerType;
        const priority = suggestPriority(element);
        const properties = suggestProperties(screenContext, element.elementCategory, element.name);

        return {
          id: `evt_${index + 1}`,
          index: index + 1,
          screenName: element.frameName,
          elementName: element.name,
          eventName,
          trigger,
          properties,
          priority,
          isCustomized: false,
          interactiveElement: element,
        };
      });

      dispatch({ type: 'SET_TRACKING_EVENTS', payload: events });
      dispatch({ type: 'SET_PROGRESS', payload: 100 });

      // Auto-save to local history
      try { saveSnapshot('Demo File', DEMO_FIGMA_URL, events); } catch { /* ignore */ }

      await new Promise(r => setTimeout(r, 500));
      dispatch({ type: 'SET_STEP', payload: 'audit' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Demo analysis failed';
      dispatch({ type: 'SET_ERROR', payload: message });
    }
  }, []);

  return (
    <TrackingContext.Provider value={{ state, dispatch, analyzeFile, analyzeDemo }}>
      {children}
    </TrackingContext.Provider>
  );
}

export function useTracking() {
  const context = useContext(TrackingContext);
  if (!context) {
    throw new Error('useTracking must be used within a TrackingProvider');
  }
  return context;
}
