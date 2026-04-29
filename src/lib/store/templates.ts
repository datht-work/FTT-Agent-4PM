// Template Library
// Save, load, and reuse tracking plan templates in localStorage
// A template is a named collection of events that can be used as a starting point

import { TrackingEvent } from '../figma/types';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TrackingTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  createdAt: string;
  eventCount: number;
  events: TemplateEvent[];
  tags: string[];
}

/** Stripped-down event for templates — no IDs, just schema */
export interface TemplateEvent {
  screenName: string;
  elementName: string;
  eventName: string;
  trigger: string;
  priority: string;
  properties: Array<{
    key: string;
    type: string;
    description: string;
    required: boolean;
  }>;
}

export type TemplateCategory =
  | 'auth'
  | 'onboarding'
  | 'ecommerce'
  | 'dashboard'
  | 'settings'
  | 'general'
  | 'custom';

// ─── Built-in templates ───────────────────────────────────────────────────────

export const BUILTIN_TEMPLATES: TrackingTemplate[] = [
  {
    id: 'builtin_auth',
    name: 'Auth Flow',
    description: 'Standard login, signup, and password reset events',
    category: 'auth',
    createdAt: '2026-01-01T00:00:00Z',
    tags: ['auth', 'login', 'signup'],
    eventCount: 6,
    events: [
      { screenName: 'Login', elementName: 'Login Button', eventName: 'Login Button Clicked', trigger: 'click', priority: 'P0', properties: [{ key: 'method', type: 'string', description: 'Authentication method (email, google, etc)', required: true }] },
      { screenName: 'Login', elementName: 'Email Input', eventName: 'Email Input Focused', trigger: 'focus', priority: 'P1', properties: [{ key: 'screen', type: 'string', description: 'Current screen name', required: true }] },
      { screenName: 'Signup', elementName: 'Create Account Button', eventName: 'Create Account Button Clicked', trigger: 'click', priority: 'P0', properties: [{ key: 'signup_method', type: 'string', description: 'Signup method', required: true }, { key: 'referral_source', type: 'string', description: 'Where user came from', required: false }] },
      { screenName: 'Forgot Password', elementName: 'Send Reset Link Button', eventName: 'Send Reset Link Button Clicked', trigger: 'click', priority: 'P1', properties: [{ key: 'email_provided', type: 'boolean', description: 'Whether user entered email', required: true }] },
      { screenName: 'Login', elementName: 'Login Screen', eventName: 'Login Screen Viewed', trigger: 'view', priority: 'P0', properties: [{ key: 'source', type: 'string', description: 'Entry point', required: false }] },
      { screenName: 'Signup', elementName: 'Signup Screen', eventName: 'Signup Screen Viewed', trigger: 'view', priority: 'P0', properties: [{ key: 'source', type: 'string', description: 'Entry point', required: false }] },
    ],
  },
  {
    id: 'builtin_ecommerce',
    name: 'E-commerce Funnel',
    description: 'Product view, add to cart, checkout, and purchase events',
    category: 'ecommerce',
    createdAt: '2026-01-01T00:00:00Z',
    tags: ['ecommerce', 'purchase', 'cart'],
    eventCount: 7,
    events: [
      { screenName: 'Product', elementName: 'Product Screen', eventName: 'Product Screen Viewed', trigger: 'view', priority: 'P0', properties: [{ key: 'product_id', type: 'string', description: 'Product identifier', required: true }, { key: 'product_name', type: 'string', description: 'Product name', required: true }, { key: 'price', type: 'number', description: 'Product price', required: true }] },
      { screenName: 'Product', elementName: 'Add to Cart Button', eventName: 'Add to Cart Button Clicked', trigger: 'click', priority: 'P0', properties: [{ key: 'product_id', type: 'string', description: 'Product identifier', required: true }, { key: 'quantity', type: 'number', description: 'Units added', required: true }] },
      { screenName: 'Cart', elementName: 'Cart Screen', eventName: 'Cart Screen Viewed', trigger: 'view', priority: 'P0', properties: [{ key: 'item_count', type: 'number', description: 'Number of items in cart', required: true }, { key: 'total_value', type: 'number', description: 'Total cart value', required: true }] },
      { screenName: 'Checkout', elementName: 'Checkout Button', eventName: 'Checkout Button Clicked', trigger: 'click', priority: 'P0', properties: [{ key: 'item_count', type: 'number', description: 'Items checked out', required: true }] },
      { screenName: 'Payment', elementName: 'Pay Button', eventName: 'Pay Button Clicked', trigger: 'click', priority: 'P0', properties: [{ key: 'payment_method', type: 'string', description: 'Payment method used', required: true }, { key: 'total_amount', type: 'number', description: 'Transaction value', required: true }] },
      { screenName: 'Order Success', elementName: 'Order Success Screen', eventName: 'Order Success Screen Viewed', trigger: 'view', priority: 'P0', properties: [{ key: 'order_id', type: 'string', description: 'Order identifier', required: true }, { key: 'revenue', type: 'number', description: 'Revenue generated', required: true }] },
      { screenName: 'Product', elementName: 'Wishlist Button', eventName: 'Wishlist Button Clicked', trigger: 'click', priority: 'P2', properties: [{ key: 'product_id', type: 'string', description: 'Product identifier', required: true }] },
    ],
  },
  {
    id: 'builtin_onboarding',
    name: 'Onboarding Flow',
    description: 'User onboarding steps, skip, and completion events',
    category: 'onboarding',
    createdAt: '2026-01-01T00:00:00Z',
    tags: ['onboarding', 'activation', 'aha-moment'],
    eventCount: 5,
    events: [
      { screenName: 'Welcome', elementName: 'Get Started Button', eventName: 'Get Started Button Clicked', trigger: 'click', priority: 'P0', properties: [] },
      { screenName: 'Onboarding Step 1', elementName: 'Next Button', eventName: 'Onboarding Next Button Clicked', trigger: 'click', priority: 'P0', properties: [{ key: 'step', type: 'number', description: 'Current step number', required: true }, { key: 'total_steps', type: 'number', description: 'Total onboarding steps', required: true }] },
      { screenName: 'Onboarding', elementName: 'Skip Button', eventName: 'Onboarding Skip Button Clicked', trigger: 'click', priority: 'P0', properties: [{ key: 'step_skipped', type: 'number', description: 'Step user skipped from', required: true }] },
      { screenName: 'Onboarding Complete', elementName: 'Complete Screen', eventName: 'Onboarding Complete Screen Viewed', trigger: 'view', priority: 'P0', properties: [{ key: 'completion_rate', type: 'number', description: 'Percentage of steps completed', required: false }] },
      { screenName: 'Profile Setup', elementName: 'Save Profile Button', eventName: 'Save Profile Button Clicked', trigger: 'click', priority: 'P1', properties: [{ key: 'fields_filled', type: 'number', description: 'Number of profile fields completed', required: false }] },
    ],
  },
];

// ─── Storage ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'ftt-templates';

export function loadCustomTemplates(): TrackingTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as TrackingTemplate[];
  } catch { /* ignore */ }
  return [];
}

export function loadAllTemplates(): TrackingTemplate[] {
  return [...BUILTIN_TEMPLATES, ...loadCustomTemplates()];
}

export function saveCustomTemplate(template: Omit<TrackingTemplate, 'id' | 'createdAt'>): TrackingTemplate {
  const existing = loadCustomTemplates();
  const newTemplate: TrackingTemplate = {
    ...template,
    id: `custom_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [newTemplate, ...existing];
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch { /* ignore */ }
  return newTemplate;
}

export function deleteCustomTemplate(id: string): void {
  const existing = loadCustomTemplates();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.filter(t => t.id !== id))); } catch { /* ignore */ }
}

// ─── Converters ───────────────────────────────────────────────────────────────

/** Convert live TrackingEvents to template format */
export function eventsToTemplate(
  events: TrackingEvent[],
  name: string,
  description: string,
  category: TemplateCategory,
  tags: string[]
): TrackingTemplate {
  return {
    id: `custom_${Date.now()}`,
    name,
    description,
    category,
    createdAt: new Date().toISOString(),
    eventCount: events.length,
    tags,
    events: events.map(e => ({
      screenName: e.screenName,
      elementName: e.elementName,
      eventName: e.eventName,
      trigger: e.trigger,
      priority: e.priority,
      properties: e.properties.map(p => ({
        key: p.key,
        type: p.type,
        description: p.description,
        required: p.required,
      })),
    })),
  };
}

export const CATEGORY_LABELS: Record<TemplateCategory, string> = {
  auth: '🔐 Auth',
  onboarding: '🚀 Onboarding',
  ecommerce: '🛒 E-commerce',
  dashboard: '📊 Dashboard',
  settings: '⚙️ Settings',
  general: '📋 General',
  custom: '✨ Custom',
};
