'use client';

import { useEffect } from 'react';

export default function AuthBroadcast() {
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const broadcast = new BroadcastChannel('auth');
    broadcast.onmessage = (event: MessageEvent) => {
      if (event.data == 'logout') {
        // window.location.reload();
      }
    };
    return () => broadcast.close();
  }, []);
  return null;
}
