import { useEffect, useState } from 'react';

import type { AndroidProcessTextHandoff } from './processTextHandoff';
import {
  getInitialProcessTextHandoff,
  subscribeToProcessTextHandoffs,
} from './nativeProcessTextHandoff';

export function useProcessTextHandoff(): AndroidProcessTextHandoff | null {
  const [handoff, setHandoff] = useState<AndroidProcessTextHandoff | null>(null);

  useEffect(() => {
    let isMounted = true;

    void getInitialProcessTextHandoff().then((initialHandoff) => {
      if (isMounted && initialHandoff) {
        setHandoff(initialHandoff);
      }
    });

    const subscription = subscribeToProcessTextHandoffs((nextHandoff) => {
      setHandoff(nextHandoff);
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  return handoff;
}
