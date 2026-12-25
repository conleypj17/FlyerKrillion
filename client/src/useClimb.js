import { useEffect, useState } from 'react';
import { STEP_MS } from './levels.js';

// Rises one atmosphere level at a time and names each level on the way
export function useClimb(target, instant) {
  const [shown, setShown] = useState(target);
  const [label, setLabel] = useState(null);

  useEffect(() => {
    if (shown === target) {
      const id = setTimeout(() => setLabel(null), STEP_MS); // last label lingers briefly
      return () => clearTimeout(id);
    }
    if (instant || target <= 1 || target < shown) { // descents and resets are instant
      setShown(target);
      setLabel(null);
      return;
    }
    const id = setTimeout(() => {
      setShown(shown + 1);
      setLabel(shown + 1); // index of the level being entered
    }, label ? STEP_MS : 0);
    return () => clearTimeout(id);
  }, [target, shown, instant]);

  return { shown, label };
}
