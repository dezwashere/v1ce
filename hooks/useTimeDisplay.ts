import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DeviceEventEmitter } from "react-native";
import { TIME_DISPLAY_OPTIONS, type TimeDisplayFormat } from "@/lib/timeDisplay";
export const TIME_DISPLAY_KEY = "design_test_time_display_v1";
const event = "design_test_time_display_changed";
let current: TimeDisplayFormat = "auto";
let loading: Promise<TimeDisplayFormat> | undefined;
let revision = 0;
function read() {
  if (!loading) { const version = revision; loading = AsyncStorage.getItem(TIME_DISPLAY_KEY).then(value => {
    if (version === revision && TIME_DISPLAY_OPTIONS.includes(value as TimeDisplayFormat)) current = value as TimeDisplayFormat;
    return current;
  }).catch(() => current); }
  return loading;
}
export async function saveTimeDisplay(value: TimeDisplayFormat) {
  if (!TIME_DISPLAY_OPTIONS.includes(value)) throw new Error("Invalid time display");
  await AsyncStorage.setItem(TIME_DISPLAY_KEY, value);
  current = value; revision++; loading = Promise.resolve(value); DeviceEventEmitter.emit(event, value);
}
export function useTimeDisplay() {
  const [format, setFormat] = useState<TimeDisplayFormat>(current);
  useEffect(() => { let active = true; void read().then(value => { if (active) setFormat(value); });
    const subscription = DeviceEventEmitter.addListener(event, setFormat);
    return () => { active = false; subscription.remove(); };
  }, []);
  return { format, saveTimeDisplay };
}
