import { useEffect, useRef } from 'react';
import type { TabId } from '../types/miqyas';

interface UseAndroidBackGuardOptions {
  activeTab: TabId;
  hasOpenOverlay: boolean;
  onCloseTopOverlay: () => void;
  onReturnToRootTab: () => void;
  onShowExitToast: () => void;
}

/**
 * Rule 3: Multi-Step Android Back-Gesture Guard (Single-Sentinel History Guard).
 * Arms a single sentinel state on mount & first user interaction, reading live refs on popstate.
 */
export function useAndroidBackGuard({
  activeTab,
  hasOpenOverlay,
  onCloseTopOverlay,
  onReturnToRootTab,
  onShowExitToast,
}: UseAndroidBackGuardOptions) {
  const stateRef = useRef({
    activeTab,
    hasOpenOverlay,
    onCloseTopOverlay,
    onReturnToRootTab,
    onShowExitToast,
  });

  stateRef.current = {
    activeTab,
    hasOpenOverlay,
    onCloseTopOverlay,
    onReturnToRootTab,
    onShowExitToast,
  };

  const armedRef = useRef(false);
  const lastBackPressRef = useRef<number>(0);

  useEffect(() => {
    const ensureSentinel = () => {
      try {
        if (!window.history.state || !window.history.state.miqyasGuard) {
          window.history.pushState({ miqyasGuard: true }, '');
        }
        armedRef.current = true;
      } catch {
        // Ignore restricted history environments
      }
    };

    ensureSentinel();

    const handleFirstInteraction = () => {
      if (!armedRef.current) {
        ensureSentinel();
      }
    };

    const handlePopState = () => {
      const current = stateRef.current;

      // Step 1: Close topmost open modal, sheet, or expanded accordion sub-view
      if (current.hasOpenOverlay) {
        current.onCloseTopOverlay();
        ensureSentinel();
        return;
      }

      // Step 2: If on a non-default bottom tab, return to the default main tab ('calculator')
      if (current.activeTab !== 'calculator') {
        current.onReturnToRootTab();
        ensureSentinel();
        return;
      }

      // Step 3: On root screen — require double swipe within 2.2s to exit
      const now = Date.now();
      if (now - lastBackPressRef.current < 2200) {
        // Allow actual exit on second back gesture within 2.2s
        armedRef.current = false;
        window.history.back();
        return;
      }

      lastBackPressRef.current = now;
      current.onShowExitToast();
      ensureSentinel();
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);
}
