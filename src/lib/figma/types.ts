// Figma REST API TypeScript Types
// Based on Figma REST API v1 specification

export type NodeType =
  | 'DOCUMENT'
  | 'CANVAS'
  | 'FRAME'
  | 'GROUP'
  | 'SECTION'
  | 'VECTOR'
  | 'BOOLEAN_OPERATION'
  | 'STAR'
  | 'LINE'
  | 'ELLIPSE'
  | 'REGULAR_POLYGON'
  | 'RECTANGLE'
  | 'TABLE'
  | 'TABLE_CELL'
  | 'TEXT'
  | 'SLICE'
  | 'COMPONENT'
  | 'COMPONENT_SET'
  | 'INSTANCE'
  | 'STICKY'
  | 'SHAPE_WITH_TEXT'
  | 'CONNECTOR'
  | 'WIDGET';

export interface FigmaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface FigmaRectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FigmaNode {
  id: string;
  name: string;
  type: NodeType;
  visible?: boolean;
  children?: FigmaNode[];
  // Layout
  absoluteBoundingBox?: FigmaRectangle;
  absoluteRenderBounds?: FigmaRectangle;
  // Prototype transitions
  transitionNodeID?: string;
  transitionDuration?: number;
  transitionEasing?: string;
  // Text
  characters?: string;
  // Component
  componentId?: string;
  componentProperties?: Record<string, {
    type: string;
    value: string | boolean;
  }>;
  // Instance
  mainComponent?: {
    id: string;
    name: string;
  };
  // Styles
  fills?: Array<{
    type: string;
    color?: FigmaColor;
    visible?: boolean;
  }>;
  strokes?: Array<{
    type: string;
    color?: FigmaColor;
  }>;
  // Effects
  effects?: Array<{
    type: string;
    visible?: boolean;
  }>;
  // Constraints
  constraints?: {
    vertical: string;
    horizontal: string;
  };
  // Auto Layout
  layoutMode?: 'NONE' | 'HORIZONTAL' | 'VERTICAL';
  primaryAxisSizingMode?: string;
  counterAxisSizingMode?: string;
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  itemSpacing?: number;
  // Corner Radius
  cornerRadius?: number;
  // Opacity
  opacity?: number;
  // Blend Mode
  blendMode?: string;
  // Interactions (prototype)
  interactions?: Array<{
    trigger: {
      type: string;
    };
    actions: Array<{
      type: string;
      destinationId?: string;
      navigation?: string;
      transition?: {
        type: string;
        duration: number;
        easing: { type: string };
      };
    }>;
  }>;
}

export interface FigmaFileResponse {
  name: string;
  lastModified: string;
  thumbnailUrl?: string;
  version: string;
  document?: FigmaNode;
  nodes?: Record<string, {
    document: FigmaNode;
    components: Record<string, FigmaComponentMeta>;
    schemaVersion: number;
    styles: Record<string, unknown>;
  }>;
}

export interface FigmaComponentMeta {
  key: string;
  name: string;
  description: string;
  componentSetId?: string;
}

export interface FigmaFileMeta {
  name: string;
  lastModified: string;
  version: string;
  pages: Array<{
    id: string;
    name: string;
  }>;
}

// Internal parsed types used by the engine

export interface ParsedNode {
  id: string;
  name: string;
  type: NodeType;
  visible: boolean;
  depth: number;
  parentId?: string;
  parentName?: string;
  frameName: string; // The top-level frame this belongs to
  hasTransition: boolean;
  transitionTarget?: string;
  characters?: string;
  componentId?: string;
  children: ParsedNode[];
  rawNode: FigmaNode;
}

export interface InteractiveElement {
  id: string;
  nodeId: string;
  name: string;
  type: NodeType;
  frameName: string;
  parentName?: string;
  detectionSignals: DetectionSignal[];
  confidenceScore: number; // 0 to 1
  elementCategory: ElementCategory;
  hasPrototypeInteraction: boolean;
  characters?: string;
  boundingBox?: FigmaRectangle; // from rawNode.absoluteBoundingBox
}

export type ElementCategory =
  | 'button'
  | 'input'
  | 'toggle'
  | 'navigation'
  | 'card'
  | 'link'
  | 'dropdown'
  | 'modal'
  | 'tab'
  | 'form'
  | 'media'
  | 'other';

export interface DetectionSignal {
  type: 'name_match' | 'type_match' | 'transition' | 'parent_context' | 'component';
  weight: number;
  detail: string;
}

export type TriggerType = 'click' | 'view' | 'toggle' | 'submit' | 'focus' | 'scroll' | 'hover' | 'select';
export type PriorityLevel = 'P0' | 'P1' | 'P2';

export interface EventProperty {
  key: string;
  type: 'string' | 'number' | 'boolean' | 'object';
  description: string;
  required: boolean;
}

export interface TrackingEvent {
  id: string;
  index: number;
  screenName: string;
  elementName: string;
  eventName: string;
  trigger: TriggerType;
  properties: EventProperty[];
  priority: PriorityLevel;
  isCustomized: boolean;
  interactiveElement: InteractiveElement;
}

export interface AppState {
  step: 'input' | 'analyzing' | 'audit' | 'export';
  figmaToken: string;
  figmaUrl: string;
  fileKey: string;
  nodeId?: string;
  fileName: string;
  rawNodes: ParsedNode[];
  detectedElements: InteractiveElement[];
  trackingEvents: TrackingEvent[];
  error?: string;
  analysisProgress: number; // 0 to 100
}

export type AppAction =
  | { type: 'SET_TOKEN'; payload: string }
  | { type: 'SET_URL'; payload: string }
  | { type: 'SET_FILE_INFO'; payload: { fileKey: string; nodeId?: string; fileName: string } }
  | { type: 'START_ANALYSIS' }
  | { type: 'SET_PROGRESS'; payload: number }
  | { type: 'SET_RAW_NODES'; payload: ParsedNode[] }
  | { type: 'SET_DETECTED_ELEMENTS'; payload: InteractiveElement[] }
  | { type: 'SET_TRACKING_EVENTS'; payload: TrackingEvent[] }
  | { type: 'UPDATE_EVENT'; payload: { id: string; updates: Partial<TrackingEvent> } }
  | { type: 'RENAME_ALL_EVENTS'; payload: Array<{ id: string; eventName: string }> }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'SET_STEP'; payload: AppState['step'] }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'RESET' };
