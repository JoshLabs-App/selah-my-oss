import { useCallback, useRef, useState } from "react";
import { isNatureSceneVideoReady, preloadAdjacentNatureSceneVideos } from "../media/natureSceneReadiness";

type Args = {
  homeFocused: boolean;
  homeFocusedRef: { current: boolean };
  sceneId: string;
  sceneIdList: string[];
  loading: boolean;
  coverVideoPosterOnly: boolean;
  forcePosterStage: boolean;
  enabled: boolean;
};

export function useHomeNatureSceneVideoReadiness({
  homeFocused,
  homeFocusedRef,
  sceneId,
  sceneIdList,
  loading,
  forcePosterStage,
  enabled,
}: Args) {
  const [waitingSceneId, setWaitingSceneId] = useState<string | null>(null);
  const waitingRef = useRef<string | null>(null);

  const showSceneLoader = Boolean(
    enabled && !loading && !forcePosterStage && waitingSceneId && waitingSceneId === sceneId,
  );

  const clearSceneSwitchWait = useCallback(() => {
    waitingRef.current = null;
    setWaitingSceneId(null);
  }, []);

  const beginSceneSwitchWait = useCallback((id: string) => {
    waitingRef.current = id;
    setWaitingSceneId(id);
  }, []);

  const handleSceneVideoReady = useCallback(
    (id: string) => {
      if (waitingRef.current === id) clearSceneSwitchWait();
      if (isNatureSceneVideoReady(id)) clearSceneSwitchWait();
    },
    [clearSceneSwitchWait],
  );

  const preloadAdjacentWhenFocused = useCallback(
    (ids: string[], activeId: string) => {
      if (!enabled || !homeFocused || !homeFocusedRef.current) return;
      void preloadAdjacentNatureSceneVideos(ids, activeId);
    },
    [enabled, homeFocused, homeFocusedRef],
  );

  return {
    waitingSceneId,
    showSceneLoader,
    handleSceneVideoReady,
    preloadAdjacentWhenFocused,
    beginSceneSwitchWait,
    clearSceneSwitchWait,
  };
}
