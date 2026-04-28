// Context-Aware Property Suggester
// Automatically suggests event properties based on screen context and element type

import { ElementCategory, EventProperty } from '../figma/types';

/**
 * Suggest properties for a tracking event based on context
 */
export function suggestProperties(
  screenContext: string,
  elementCategory: ElementCategory,
  elementName: string
): EventProperty[] {
  const properties: EventProperty[] = [];

  // Always include base properties
  properties.push(...getBaseProperties());

  // Add context-specific properties
  properties.push(...getContextProperties(screenContext));

  // Add element-type-specific properties
  properties.push(...getElementProperties(elementCategory, elementName));

  // Deduplicate by key
  const seen = new Set<string>();
  return properties.filter(p => {
    if (seen.has(p.key)) return false;
    seen.add(p.key);
    return true;
  });
}

/**
 * Base properties always recommended
 */
function getBaseProperties(): EventProperty[] {
  return [
    {
      key: 'screen_name',
      type: 'string',
      description: 'Name of the current screen/page',
      required: true,
    },
  ];
}

/**
 * Screen context-specific properties
 */
function getContextProperties(context: string): EventProperty[] {
  const contextMap: Record<string, EventProperty[]> = {
    payment: [
      { key: 'amount', type: 'number', description: 'Transaction amount', required: true },
      { key: 'currency', type: 'string', description: 'Currency code (e.g., USD, VND)', required: true },
      { key: 'payment_method', type: 'string', description: 'Selected payment method', required: false },
      { key: 'order_id', type: 'string', description: 'Unique order identifier', required: true },
      { key: 'coupon_code', type: 'string', description: 'Applied coupon/discount code', required: false },
    ],
    auth: [
      { key: 'auth_method', type: 'string', description: 'Authentication method (email, google, apple)', required: true },
      { key: 'is_new_user', type: 'boolean', description: 'Whether this is a new registration', required: false },
      { key: 'auth_step', type: 'string', description: 'Current step in auth flow', required: false },
    ],
    onboarding: [
      { key: 'step_number', type: 'number', description: 'Current step number', required: true },
      { key: 'total_steps', type: 'number', description: 'Total number of steps', required: true },
      { key: 'is_skipped', type: 'boolean', description: 'Whether the step was skipped', required: false },
      { key: 'onboarding_variant', type: 'string', description: 'A/B test variant of onboarding flow', required: false },
    ],
    search: [
      { key: 'query', type: 'string', description: 'Search query text', required: true },
      { key: 'result_count', type: 'number', description: 'Number of results returned', required: false },
      { key: 'filter_applied', type: 'string', description: 'Active filters', required: false },
      { key: 'search_type', type: 'string', description: 'Type of search (keyword, category, voice)', required: false },
    ],
    product: [
      { key: 'item_id', type: 'string', description: 'Unique product identifier', required: true },
      { key: 'item_name', type: 'string', description: 'Product name', required: true },
      { key: 'category', type: 'string', description: 'Product category', required: false },
      { key: 'price', type: 'number', description: 'Product price', required: false },
      { key: 'position', type: 'number', description: 'Position in listing/feed', required: false },
    ],
    settings: [
      { key: 'setting_name', type: 'string', description: 'Name of the setting changed', required: true },
      { key: 'old_value', type: 'string', description: 'Previous setting value', required: false },
      { key: 'new_value', type: 'string', description: 'New setting value', required: true },
    ],
    dashboard: [
      { key: 'section', type: 'string', description: 'Dashboard section interacted with', required: false },
      { key: 'time_range', type: 'string', description: 'Selected time range filter', required: false },
      { key: 'metric_type', type: 'string', description: 'Type of metric being viewed', required: false },
    ],
    messaging: [
      { key: 'conversation_id', type: 'string', description: 'Unique conversation identifier', required: false },
      { key: 'message_type', type: 'string', description: 'Type of message (text, image, file)', required: false },
      { key: 'is_group', type: 'boolean', description: 'Whether it is a group conversation', required: false },
    ],
    media: [
      { key: 'media_id', type: 'string', description: 'Unique media identifier', required: true },
      { key: 'media_type', type: 'string', description: 'Type of media (photo, video, audio)', required: true },
      { key: 'duration', type: 'number', description: 'Media duration in seconds', required: false },
    ],
    social: [
      { key: 'post_id', type: 'string', description: 'Unique post identifier', required: false },
      { key: 'content_type', type: 'string', description: 'Type of content (text, image, video)', required: false },
      { key: 'author_id', type: 'string', description: 'Content author identifier', required: false },
    ],
    general: [
      { key: 'element_id', type: 'string', description: 'Unique element identifier', required: false },
    ],
  };

  return contextMap[context] || contextMap.general;
}

/**
 * Element type-specific properties
 */
function getElementProperties(category: ElementCategory, elementName: string): EventProperty[] {
  const categoryMap: Record<ElementCategory, EventProperty[]> = {
    button: [
      { key: 'button_text', type: 'string', description: 'Text label of the button', required: false },
    ],
    input: [
      { key: 'field_name', type: 'string', description: 'Name/label of the input field', required: true },
      { key: 'field_type', type: 'string', description: 'Type of input (text, email, password, number)', required: false },
    ],
    toggle: [
      { key: 'toggle_state', type: 'boolean', description: 'New state of the toggle (on/off)', required: true },
      { key: 'toggle_name', type: 'string', description: 'Name of the toggle setting', required: true },
    ],
    navigation: [
      { key: 'destination', type: 'string', description: 'Navigation destination screen', required: true },
      { key: 'source', type: 'string', description: 'Source screen of navigation', required: true },
    ],
    card: [
      { key: 'card_index', type: 'number', description: 'Position index of the card', required: false },
      { key: 'card_title', type: 'string', description: 'Title of the card', required: false },
    ],
    link: [
      { key: 'link_url', type: 'string', description: 'URL of the link', required: false },
      { key: 'link_text', type: 'string', description: 'Display text of the link', required: false },
    ],
    dropdown: [
      { key: 'selected_value', type: 'string', description: 'Value selected from dropdown', required: true },
      { key: 'dropdown_name', type: 'string', description: 'Name of the dropdown', required: true },
    ],
    modal: [
      { key: 'modal_name', type: 'string', description: 'Identifier of the modal', required: true },
      { key: 'trigger_source', type: 'string', description: 'What triggered the modal to appear', required: false },
    ],
    tab: [
      { key: 'tab_name', type: 'string', description: 'Name of the selected tab', required: true },
      { key: 'tab_index', type: 'number', description: 'Index of the selected tab', required: false },
      { key: 'previous_tab', type: 'string', description: 'Previously active tab', required: false },
    ],
    form: [
      { key: 'form_name', type: 'string', description: 'Name of the form', required: true },
      { key: 'field_count', type: 'number', description: 'Number of fields in the form', required: false },
      { key: 'is_valid', type: 'boolean', description: 'Whether form passed validation', required: false },
    ],
    media: [
      { key: 'media_action', type: 'string', description: 'Media action (play, pause, seek)', required: true },
      { key: 'progress', type: 'number', description: 'Media progress percentage', required: false },
    ],
    other: [
      { key: 'element_type', type: 'string', description: 'Type of the element', required: false },
    ],
  };

  // Check element name for additional hints
  const extraProps: EventProperty[] = [];
  const lowerName = elementName.toLowerCase();

  if (lowerName.includes('share')) {
    extraProps.push({ key: 'share_method', type: 'string', description: 'Sharing method (copy_link, email, social)', required: false });
  }
  if (lowerName.includes('filter') || lowerName.includes('sort')) {
    extraProps.push({ key: 'filter_type', type: 'string', description: 'Type of filter applied', required: false });
    extraProps.push({ key: 'filter_value', type: 'string', description: 'Value of filter applied', required: false });
  }
  if (lowerName.includes('like') || lowerName.includes('favorite') || lowerName.includes('heart')) {
    extraProps.push({ key: 'is_liked', type: 'boolean', description: 'New like state', required: true });
  }

  return [...(categoryMap[category] || []), ...extraProps];
}
