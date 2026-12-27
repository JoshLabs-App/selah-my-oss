import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  DEFAULT_LOCALE,
  inferAppLocaleFromDevice,
  LOCALE_STORAGE_KEY,
  LOCALE_STORAGE_KEY_LEGACY,
  parseLocale,
  type AppLocale,
} from "./config";

let locale: AppLocale = DEFAULT_LOCALE;
let hydrated = false;
/** 用户点过语言芯片后，启动水合 / 资料同步不得再盖回。 */
let userPicked = false;
let hydrateEpoch = 0;

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => {
    try {
      l();
    } catch {
      /* ignore */
    }
  });
}

export function getLocale(): AppLocale {
  return locale;
}

export function isLocaleHydrated(): boolean {
  return hydrated;
}

export function isLocaleUserPicked(): boolean {
  return userPicked;
}

export function subscribeLocale(onStore: () => void): () => void {
  listeners.add(onStore);
  return () => listeners.delete(onStore);
}

export async function hydrateLocaleFromStorage(): Promise<AppLocale> {
  if (userPicked || hydrated) return locale;
  const epoch = ++hydrateEpoch;
  try {
    const raw =
      (await AsyncStorage.getItem(LOCALE_STORAGE_KEY)) ??
      (await AsyncStorage.getItem(LOCALE_STORAGE_KEY_LEGACY));
    if (userPicked || epoch !== hydrateEpoch) return locale;
    if (raw) {
      locale = parseLocale(raw);
      await AsyncStorage.setItem(LOCALE_STORAGE_KEY, locale);
      await AsyncStorage.removeItem(LOCALE_STORAGE_KEY_LEGACY);
    } else {
      locale = inferAppLocaleFromDevice();
      await AsyncStorage.setItem(LOCALE_STORAGE_KEY, locale);
    }
  } catch {
    if (!userPicked && epoch === hydrateEpoch) locale = DEFAULT_LOCALE;
  }
  if (userPicked || epoch !== hydrateEpoch) return locale;
  hydrated = true;
  emit();
  return locale;
}

export async function setLocale(next: AppLocale): Promise<void> {
  userPicked = true;
  hydrateEpoch += 1;
  const changed = next !== locale;
  locale = next;
  hydrated = true;
  if (changed) emit();
  try {
    await AsyncStorage.setItem(LOCALE_STORAGE_KEY, next);
    await AsyncStorage.removeItem(LOCALE_STORAGE_KEY_LEGACY);
  } catch {
    /* ignore */
  }
}
