import { useCallback, useSyncExternalStore } from "react";

import { DEFAULT_LOCAL_SETTINGS, type LocalSettings } from "./local";
import {
  getBaseSettingsSnapshot,
  subscribe,
  updateLocalSettings,
  type LocalSettingsSetter,
} from "./store";

export function useLocalSettings(): [LocalSettings, LocalSettingsSetter] {
  const settings = useSyncExternalStore(
    subscribe,
    getBaseSettingsSnapshot,
    () => DEFAULT_LOCAL_SETTINGS,
  );

  const setSettings = useCallback<LocalSettingsSetter>((key, value) => {
    updateLocalSettings(key, value);
  }, []);

  return [settings, setSettings];
}
