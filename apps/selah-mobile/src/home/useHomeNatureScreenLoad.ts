import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";
import { InteractionManager, Platform } from "react-native";
import { configureShellAudioMode } from "../audio/shellAudioMode";
import { ensureNatureResourcePackSync } from "../media/natureResourcePackSync";
import { useNatureResourcePackSync } from "../media/useNatureResourcePackSync";
import {
  ensureNatureSettingsLocallyPlayable,
  fetchNatureSettings,
  getBundledNatureSettings,
} from "../api/fetchNatureSettings";
import { isMobileBundledOnly } from "../config/mobileBundledOnly";
import { getNatureRemoteAssetBaseUrl } from "../config/natureAssetBaseUrl";
import {
  readNatureActiveSceneId,
  readNatureLoopAllScenesEnabled,
  writeNatureLoopAllScenesEnabled,
} from "../nature/natureActiveScenePrefs";
import {
  readNatureAmbientSceneSlotId,
  writeNatureAmbientSceneSlotId,
} from "../nature/natureAmbientScenePrefs";
import {
  NATURE_AMBIENT_SCENE_SLOTS,
  resolveColdStartAmbientSlot,
  type NatureAmbientSceneSlotId,
} from "../nature/ambientSceneSlots";
import {
  readNatureSceneUsageMap,
  type NatureSceneUsageMap,
} from "../nature/natureSceneUsage";
import type { NatureSettingsV2 } from "../types/nature";
import {
  DEFAULT_SOFT_FOCUS,
  readNatureSoftFocusPrefs,
  type NatureSoftFocusPrefs,
} from "./natureHomePrefs";
import {
  DEFAULT_NATURE_LIVE_VIDEO,
  readNatureLiveVideoEnabled,
} from "./natureHomeLiveVideoPrefs";
import { bootWithBundled, bundledOnBoot } from "./homeNatureScreenConstants";
import {
  ensureNatureSceneVideoReady,
  ensurePrimaryNatureLakeVideoReady,
  PRIMARY_NATURE_LAKE_SCENE_ID,
} from "../media/natureSceneReadiness";

export function useHomeNatureScreenLoad() {
  const baseUrl = getNatureRemoteAssetBaseUrl();

  const [homeFocused, setHomeFocused] = useState(true);
  const homeFocusedRef = useRef(true);
  const naturePackRev = useNatureResourcePackSync(homeFocused);
  const [videoStageMounted, setVideoStageMounted] = useState(false);
  const videoStageMountedOnceRef = useRef(false);

  const [loading, setLoading] = useState(() => !bootWithBundled || bundledOnBoot.videos.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<NatureSettingsV2 | null>(() =>
    bootWithBundled && bundledOnBoot.videos.length > 0 ? bundledOnBoot : null,
  );
  const [localActiveId, setLocalActiveId] = useState(() => {
    const id =
      bootWithBundled && bundledOnBoot.videos.length > 0
        ? bundledOnBoot.activeVideoId?.trim() || bundledOnBoot.videos[0]?.id || ""
        : "";
    return id;
  });
  const [loopAllScenesEnabled, setLoopAllScenesEnabled] = useState(false);
  const [softFocus, setSoftFocus] = useState<NatureSoftFocusPrefs>(DEFAULT_SOFT_FOCUS);
  const [liveVideoEnabled, setLiveVideoEnabled] = useState(DEFAULT_NATURE_LIVE_VIDEO);
  const [prefsVersion, setPrefsVersion] = useState(0);
  const [activeAmbientSlotId, setActiveAmbientSlotId] = useState<NatureAmbientSceneSlotId | "">("");
  const [sceneUsageMap, setSceneUsageMap] = useState<NatureSceneUsageMap>({});
  const ambientColdStartedRef = useRef(false);

  const applySettings = useCallback(
    (data: NatureSettingsV2, stored: string | null) => {
      const playable = ensureNatureSettingsLocallyPlayable(data, baseUrl);
      setSettings(playable);
      const id =
        (stored?.trim() && playable.videos.some((v) => v.id === stored.trim()) ? stored.trim() : "") ||
        playable.activeVideoId?.trim() ||
        playable.videos[0]?.id ||
        "";
      setLocalActiveId(id);
      return id;
    },
    [baseUrl],
  );

  const applyColdStartAmbient = useCallback(async (sceneId: string) => {
    if (ambientColdStartedRef.current) return;
    ambientColdStartedRef.current = true;
    const storedAmbient = await readNatureAmbientSceneSlotId();
    const ambient = resolveColdStartAmbientSlot(sceneId, storedAmbient);
    setActiveAmbientSlotId(ambient);
    if (ambient) void writeNatureAmbientSceneSlotId(ambient);
  }, []);

  const hydrateNatureHomePrefs = useCallback(
    async (data: NatureSettingsV2) => {
      const [stored, sf, loopAllScenes, usage, liveVideo] = await Promise.all([
        readNatureActiveSceneId(),
        readNatureSoftFocusPrefs(),
        readNatureLoopAllScenesEnabled(),
        readNatureSceneUsageMap(),
        readNatureLiveVideoEnabled(),
      ]);
      const sceneId = applySettings(data, stored);
      setLoopAllScenesEnabled(loopAllScenes);
      setSoftFocus(sf);
      setLiveVideoEnabled(liveVideo);
      setSceneUsageMap(usage);
      // 冷启动跟场景默认环境音（湖景→水）；有存档则恢复。
      await applyColdStartAmbient(sceneId);
    },
    [applyColdStartAmbient, applySettings],
  );

  const load = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const [data, stored, sf, loopAllScenes, usage, liveVideo] = await Promise.all([
          fetchNatureSettings(),
          readNatureActiveSceneId(),
          readNatureSoftFocusPrefs(),
          readNatureLoopAllScenesEnabled(),
          readNatureSceneUsageMap(),
          readNatureLiveVideoEnabled(),
        ]);
        const sceneId = applySettings(data, stored);
        setLoopAllScenesEnabled(loopAllScenes);
        setSoftFocus(sf);
        setLiveVideoEnabled(liveVideo);
        setSceneUsageMap(usage);
        // 仅冷启动开环境音；silent 刷新勿覆盖会话内点关。
        if (!opts?.silent) await applyColdStartAmbient(sceneId);
        setError(null);
      } catch (e) {
        if (!opts?.silent) {
          setError(e instanceof Error ? e.message : String(e));
          setSettings(null);
        }
      } finally {
        if (!opts?.silent) setLoading(false);
      }
    },
    [applyColdStartAmbient, applySettings],
  );

  const refreshSoftFocusPrefs = useCallback(() => {
    void readNatureSoftFocusPrefs().then(setSoftFocus);
  }, []);

  const refreshLiveVideoPrefs = useCallback(() => {
    void readNatureLiveVideoEnabled().then(setLiveVideoEnabled);
  }, []);

  const onPrefsChanged = useCallback(() => {
    setPrefsVersion((n) => n + 1);
    refreshSoftFocusPrefs();
    refreshLiveVideoPrefs();
  }, [refreshSoftFocusPrefs, refreshLiveVideoPrefs]);

  const bundledScenesReady = bootWithBundled && bundledOnBoot.videos.length > 0;

  useFocusEffect(
    useCallback(() => {
      homeFocusedRef.current = true;
      setHomeFocused(true);
      void configureShellAudioMode();
      return () => {
        homeFocusedRef.current = false;
        setHomeFocused(false);
      };
    }, []),
  );

  useEffect(() => {
    if (!homeFocused) return;
    const delayMs = bundledScenesReady ? (Platform.OS === "android" ? 450 : 2500) : 1200;
    const timer = setTimeout(() => {
      void ensureNatureResourcePackSync();
    }, delayMs);
    return () => clearTimeout(timer);
  }, [bundledScenesReady, homeFocused]);

  // 湖景优先解压：不绑 focus / widget / live video；相邻场景等湖景就绪后再暖。
  useEffect(() => {
    void ensurePrimaryNatureLakeVideoReady();
  }, []);

  useEffect(() => {
    // 解压与挂载解耦：widget 冷启也先暖湖景，勿等用户关 blur / 开 live video。
    const bootSceneId =
      localActiveId.trim() ||
      settings?.activeVideoId?.trim() ||
      settings?.videos[0]?.id?.trim() ||
      bundledOnBoot.activeVideoId?.trim() ||
      bundledOnBoot.videos[0]?.id?.trim() ||
      PRIMARY_NATURE_LAKE_SCENE_ID;
    const ensureBootVideo = () => {
      const lake = ensurePrimaryNatureLakeVideoReady();
      const next = bootSceneId.trim();
      if (next && next !== PRIMARY_NATURE_LAKE_SCENE_ID) {
        return lake.then(() => ensureNatureSceneVideoReady(next));
      }
      return lake;
    };
    void ensureBootVideo();

    if (videoStageMountedOnceRef.current) {
      setVideoStageMounted(true);
      return;
    }
    if (!homeFocused) return;

    const mountVideoStage = () => {
      videoStageMountedOnceRef.current = true;
      setVideoStageMounted(true);
    };

    if (bootSceneId) {
      let cancelled = false;
      const delayMs = Platform.OS === "android" ? 240 : 480;
      const timer = setTimeout(() => {
        if (!cancelled) mountVideoStage();
      }, delayMs);
      void ensureBootVideo().finally(() => {
        if (cancelled) return;
        clearTimeout(timer);
        mountVideoStage();
      });
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }

    const timer = setTimeout(mountVideoStage, 320);
    return () => clearTimeout(timer);
  }, [homeFocused, localActiveId, settings]);

  useFocusEffect(
    useCallback(() => {
      const task = InteractionManager.runAfterInteractions(() => {
        void readNatureSoftFocusPrefs().then(setSoftFocus);
      });
      return () => task.cancel();
    }, []),
  );

  useEffect(() => {
    if (!homeFocused) return;
    const bundled = getBundledNatureSettings();
    if (bundledScenesReady) {
      setSettings((prev) => {
        if (prev?.videos.length) return prev;
        return ensureNatureSettingsLocallyPlayable(bundled, baseUrl);
      });
      setLoading(false);
      void hydrateNatureHomePrefs(bundled);
    }
    if (isMobileBundledOnly()) {
      return;
    }
    const silent = bundledScenesReady;
    const runLoad = () => void load({ silent });
    const loadDelayMs = bundledScenesReady ? (Platform.OS === "android" ? 120 : 900) : 0;
    const timer = setTimeout(() => {
      runLoad();
    }, loadDelayMs);
    return () => {
      clearTimeout(timer);
    };
  }, [baseUrl, bundledScenesReady, homeFocused, hydrateNatureHomePrefs, load]);

  useEffect(() => {
    if (!homeFocused || naturePackRev <= 0) return;
    void load({ silent: true });
  }, [homeFocused, naturePackRev, load]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      setSettings((prev) => {
        if (prev?.videos.length) return ensureNatureSettingsLocallyPlayable(prev, baseUrl);
        const bundled = getBundledNatureSettings();
        return bundled.videos.length > 0 ? bundled : prev;
      });
      setLocalActiveId((prev) => {
        if (prev.trim()) return prev;
        const bundled = getBundledNatureSettings();
        return bundled.activeVideoId?.trim() || bundled.videos[0]?.id || prev;
      });
    }, Platform.OS === "android" ? 2000 : 4500);
    return () => clearTimeout(timer);
  }, [baseUrl]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => {
      void load({ silent: true });
    }, Platform.OS === "android" ? 1200 : 2500);
    return () => clearTimeout(timer);
  }, [error, load]);

  const toggleAmbientSlot = useCallback((slotId: NatureAmbientSceneSlotId) => {
    setActiveAmbientSlotId((prev) => {
      const next = prev === slotId ? "" : slotId;
      void writeNatureAmbientSceneSlotId(next);
      return next;
    });
  }, []);

  const enableLoopAllScenes = useCallback(() => {
    setLoopAllScenesEnabled(true);
    void writeNatureLoopAllScenesEnabled(true);
  }, []);

  return {
    baseUrl,
    homeFocused,
    homeFocusedRef,
    videoStageMounted,
    loading,
    error,
    settings,
    localActiveId,
    setLocalActiveId,
    loopAllScenesEnabled,
    setLoopAllScenesEnabled,
    softFocus,
    liveVideoEnabled,
    setLiveVideoEnabled,
    prefsVersion,
    onPrefsChanged,
    sceneUsageMap,
    setSceneUsageMap,
    activeAmbientSlotId,
    setActiveAmbientSlotId,
    toggleAmbientSlot,
    enableLoopAllScenes,
    naturePackRev,
  };
}

export { NATURE_AMBIENT_SCENE_SLOTS };
