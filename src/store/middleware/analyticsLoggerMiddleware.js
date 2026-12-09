import { recordAction } from '../slices/analyticsSlice';

const pendingTimers = new Map();

function summarizePayload(action) {
  if (action.error) {
    return String(action.payload || action.error?.message || 'Error');
  }
  if (action.payload === undefined) return '—';
  if (Array.isArray(action.payload)) {
    return `Array(${action.payload.length})`;
  }
  if (typeof action.payload === 'object' && action.payload !== null) {
    if (action.payload.id) return `id: ${action.payload.id}`;
    if (action.payload.product?.id) return `product #${action.payload.product.id}`;
    if (action.payload.user?.email) return action.payload.user.email;
    return Object.keys(action.payload).slice(0, 3).join(', ') || 'object';
  }
  return String(action.payload).slice(0, 60);
}

export const analyticsLoggerMiddleware = (store) => (next) => (action) => {
  if (!action || typeof action.type !== 'string') {
    return next(action);
  }

  // Prevent infinite loop when recording analytics entries
  if (action.type.startsWith('analytics/')) {
    return next(action);
  }

  const requestId = action.meta?.requestId;
  let phase = 'sync';
  let durationMs = null;

  if (action.type.endsWith('/pending')) {
    phase = 'pending';
    if (requestId) pendingTimers.set(requestId, performance.now());
  } else if (action.type.endsWith('/fulfilled')) {
    phase = 'fulfilled';
    if (requestId && pendingTimers.has(requestId)) {
      durationMs = Math.round(performance.now() - pendingTimers.get(requestId));
      pendingTimers.delete(requestId);
    }
  } else if (action.type.endsWith('/rejected')) {
    phase = 'rejected';
    if (requestId && pendingTimers.has(requestId)) {
      durationMs = Math.round(performance.now() - pendingTimers.get(requestId));
      pendingTimers.delete(requestId);
    }
  }

  const result = next(action);

  if (import.meta.env?.DEV) {
    const tag = phase === 'sync' ? '[RTK]' : `[RTK:${phase.toUpperCase()}]`;
    console.debug(`${tag} ${action.type}`, {
      payload: action.payload,
      durationMs,
    });
  }

  store.dispatch(
    recordAction({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: action.type,
      phase,
      durationMs,
      summary: summarizePayload(action),
      timestamp: new Date().toLocaleTimeString(),
    })
  );

  return result;
};
