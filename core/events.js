/* Minimal pub/sub for decoupled cross-module notifications */
const listeners = new Map();

export function on(eventName, handler) {
  if (!listeners.has(eventName)) listeners.set(eventName, new Set());
  listeners.get(eventName).add(handler);
  return () => listeners.get(eventName)?.delete(handler);
}

export function emit(eventName, payload) {
  listeners.get(eventName)?.forEach(h => h(payload));
}

/* Canonical event names */
export const EVENTS = {
  PETS_CHANGED:     'pets:changed',
  EXPENSES_CHANGED: 'expenses:changed',
  WEIGHTS_CHANGED:  'weights:changed',
  MEDICAL_CHANGED:  'medical:changed',
};
