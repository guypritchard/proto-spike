import { useEffect } from 'react';
import { mountDiscussion } from '../dist/index.js';

/** Mount only in an explicitly enabled demo/development environment. */
export function ProtoSpike({ enabled = false, proposal, cssUrl }) {
  useEffect(() => {
    if (!enabled) return;
    const instance = mountDiscussion({ proposal, cssUrl });
    return () => instance.destroy();
  }, [enabled, proposal, cssUrl]);
  return null;
}
