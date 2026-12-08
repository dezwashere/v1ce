import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { ExtensionStorage } from "@bacons/apple-targets";
import type { SobrietyProfile } from "@/lib/supabase";
import V1CEWidgetData from "@/modules/v1ce-widget-data/src";
import { buildCoinDesign, coinInputFromProfile, normalizeShape, type CoinDesign } from "./coinDesign";
import { normalizeNumberStyle } from "../constants/coin";
import { cacheWidgetPhoto } from "./widgetPhoto";
import { V1CECoinRenderer } from "@/modules/v1ce-coin-renderer/src";
import { formatMilestoneDuration, type MilestoneDisplayFormat } from "./milestoneDuration";
import { formatProgress } from "./timeDisplay";
import { daysSince } from "@/constants/app";

export const V1CE_WIDGET_CACHE_KEY = "v1ce_widget_profile_v1";
export const V1CE_WIDGET_DESIGN_KEY = "v1ce_widget_coin_design_v2";
export const V1CE_WIDGET_FRIENDS_KEY = "v1ce_widget_selected_friends";
export type WidgetFriend = { id: string; name: string; avatar: string; avatarSeed?: string; photoFile?: string; sobrietyDate?: string | null };
const V1CE_APP_GROUP = "group.app.v1ce";
const iosWidgetStorage = new ExtensionStorage(V1CE_APP_GROUP);

let ownerSnapshotSequence = 0;

function createOwnerSnapshotGeneration(): string {
  const timestamp = Math.abs(Date.now()).toString(16).slice(-12).padStart(12, "0");
  ownerSnapshotSequence = (ownerSnapshotSequence + 1) % 0x10000;
  const sequence = ownerSnapshotSequence.toString(16).padStart(4, "0");
  const randomHigh = Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, "0");
  const randomLow = Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, "0");
  return `${timestamp}${sequence}${randomHigh}${randomLow}`;
}

const IOS_WIDGET_KEYS = {
  ready: "v1ce_widget_ready",
  sobrietyDate: "v1ce_widget_sobriety_date",
  displayName: "v1ce_widget_display_name",
  coinColor: "v1ce_widget_coin_color",
  coinShape: "v1ce_widget_coin_shape",
  coinShapePath: "v1ce_widget_coin_shape_path",
  numberStyle: "v1ce_widget_number_style",
  coinShowBorder: "v1ce_widget_coin_show_border",
  coinBorderColor: "v1ce_widget_coin_border_color",
  coinNumberColor: "v1ce_widget_coin_number_color",
  coinMotto: "v1ce_widget_coin_motto",
  coinBackIcon: "v1ce_widget_coin_back_icon",
  isPremium: "v1ce_widget_is_premium",
  personalQuote: "v1ce_widget_personal_quote",
  defaultAvatarSeed: "v1ce_widget_default_avatar_seed",
  avatarPhotoFile: "v1ce_widget_avatar_photo_file",
} as const;

export type WidgetProfileSnapshot = {
  coinDesign: CoinDesign;
  userId: string;
  sobrietyDate: string;
  displayName: string;
  coinColor: string;
  coinShape: string;
  coinShapePath: string | null;
  numberStyle: string;
  coinShowBorder: boolean;
  coinBorderColor: string | null;
  coinNumberColor: string | null;
  coinPhoto: string | null;
  coinImageOnly: boolean;
  coinMotto: string;
  coinBackIcon: string;
  isPremium: boolean;
  personalQuote: string;
  defaultAvatarSeed?: string;
  avatarPhotoFile?: string;
  ownerSnapshotGeneration?: string;
  ownerSnapshotFaces?: ("front" | "back" | "large-back")[];
  hideLargeBackMotto?: boolean;
  milestoneDisplayFormat?: MilestoneDisplayFormat;
  substances: string[];
};

export function toWidgetProfileSnapshot(
  profile: SobrietyProfile & { milestone_display_format?: MilestoneDisplayFormat },
): WidgetProfileSnapshot {
  return {
    coinDesign: buildCoinDesign(coinInputFromProfile(profile)),
    userId: profile.user_id || profile.id || "",
    sobrietyDate: profile.sobriety_date,
    displayName: profile.display_name || "",
    coinColor: profile.coin_color || "#F5D680",
    coinShape: normalizeShape(profile.coin_shape),
    coinShapePath: profile.coin_shape_path || null,
    numberStyle: normalizeNumberStyle(profile.number_style),
    coinShowBorder: profile.coin_show_border ?? true,
    coinBorderColor: profile.coin_border_color || null,
    coinNumberColor: profile.coin_number_color || null,
    coinPhoto: profile.coin_photo || null,
    coinImageOnly: profile.coin_image_only ?? false,
    coinMotto: (profile.coin_motto || "").slice(0, 20),
    coinBackIcon: profile.coin_back_icon || "none",
    isPremium: !!profile.is_premium,
    personalQuote: (profile.personal_quote || "").slice(0, 90),
    milestoneDisplayFormat: profile.milestone_display_format || "automatic",
    substances: Array.isArray(profile.substances) ? profile.substances : [],
  };
}

export async function writeWidgetFriends(friends: WidgetFriend[]) {
  const selected = friends.slice(0, 3).map((friend) => ({
    id: friend.id,
    name: friend.name.slice(0, 60),
    avatar: friend.avatar || "",
    avatarSeed: friend.avatarSeed || friend.name,
    photoFile: undefined as string | undefined,
    sobrietyDate: friend.sobrietyDate || null,
  }));
  if (Platform.OS === "ios") await Promise.all(selected.map(async friend => {
    if (!friend.avatar) return;
    try { friend.photoFile = await cacheWidgetPhoto(`friend:${friend.id}`, friend.avatar); } catch {}
  }));
  const json = JSON.stringify(selected);
  await AsyncStorage.setItem(V1CE_WIDGET_FRIENDS_KEY, json);
  if (Platform.OS === "ios") {
    iosWidgetStorage.set(V1CE_WIDGET_FRIENDS_KEY, json);
    ExtensionStorage.reloadWidget();
  } else if (Platform.OS === "android") {
    V1CEWidgetData.setFriends(json);
  }
}

function clearIosWidgetFields() {
  Object.values(IOS_WIDGET_KEYS).forEach((key) => iosWidgetStorage.remove(key));
  iosWidgetStorage.remove(V1CE_WIDGET_CACHE_KEY);
  iosWidgetStorage.remove(V1CE_WIDGET_DESIGN_KEY);
  iosWidgetStorage.remove(V1CE_WIDGET_FRIENDS_KEY);
}

function writeIosWidgetFields(snapshot: WidgetProfileSnapshot) {
  iosWidgetStorage.set(IOS_WIDGET_KEYS.sobrietyDate, snapshot.sobrietyDate);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.displayName, snapshot.displayName);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.coinColor, snapshot.coinColor);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.coinShape, snapshot.coinShape);
  snapshot.coinShapePath
    ? iosWidgetStorage.set(IOS_WIDGET_KEYS.coinShapePath, snapshot.coinShapePath)
    : iosWidgetStorage.remove(IOS_WIDGET_KEYS.coinShapePath);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.numberStyle, snapshot.numberStyle);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.coinShowBorder, snapshot.coinShowBorder ? 1 : 0);
  snapshot.coinBorderColor
    ? iosWidgetStorage.set(IOS_WIDGET_KEYS.coinBorderColor, snapshot.coinBorderColor)
    : iosWidgetStorage.remove(IOS_WIDGET_KEYS.coinBorderColor);
  snapshot.coinNumberColor
    ? iosWidgetStorage.set(IOS_WIDGET_KEYS.coinNumberColor, snapshot.coinNumberColor)
    : iosWidgetStorage.remove(IOS_WIDGET_KEYS.coinNumberColor);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.coinMotto, snapshot.coinMotto);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.coinBackIcon, snapshot.coinBackIcon);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.isPremium, snapshot.isPremium ? 1 : 0);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.personalQuote, snapshot.personalQuote);
  snapshot.defaultAvatarSeed
    ? iosWidgetStorage.set(IOS_WIDGET_KEYS.defaultAvatarSeed, snapshot.defaultAvatarSeed)
    : iosWidgetStorage.remove(IOS_WIDGET_KEYS.defaultAvatarSeed);
  snapshot.avatarPhotoFile
    ? iosWidgetStorage.set(IOS_WIDGET_KEYS.avatarPhotoFile, snapshot.avatarPhotoFile)
    : iosWidgetStorage.remove(IOS_WIDGET_KEYS.avatarPhotoFile);
  iosWidgetStorage.set(IOS_WIDGET_KEYS.ready, 1);
}

let snapshotRevision = 0;
let publishedOwnerGeneration: string | undefined;
export async function writeWidgetProfileSnapshot(profile: SobrietyProfile | null, signal?: AbortSignal) {
  if (signal?.aborted) return;
  const revision = ++snapshotRevision;
  if (!profile?.sobriety_date) {
    await AsyncStorage.removeItem(V1CE_WIDGET_CACHE_KEY);
    await AsyncStorage.removeItem(V1CE_WIDGET_FRIENDS_KEY);
    if (revision !== snapshotRevision) return;
    if (Platform.OS === "ios") {
      try {
        clearIosWidgetFields();
        publishedOwnerGeneration = undefined;
        try { V1CECoinRenderer?.clearSnapshots(); } catch {}
        ExtensionStorage.reloadWidget();
      } catch {}
    } else {
      try { V1CEWidgetData.clearSnapshot(); } catch {}
    }
    return;
  }

  const snapshotObject = toWidgetProfileSnapshot(profile);
  if (Platform.OS === "ios") {
    const normalizedMotto = (profile.coin_motto || "").trim().replace(/\s+/g, " ").toUpperCase();
    snapshotObject.hideLargeBackMotto = !normalizedMotto || normalizedMotto === "FREE FROM";
    snapshotObject.defaultAvatarSeed = profile.default_avatar_seed || undefined;
    if (profile.avatar_url) {
      try { snapshotObject.avatarPhotoFile = await cacheWidgetPhoto(`profile:${snapshotObject.userId}`, profile.avatar_url); }
      catch { /* The widget can still use the bundled avatar. */ }
    }
  }
  if (Platform.OS === "ios" && snapshotObject.coinPhoto) {
    try { snapshotObject.coinDesign.photoFile = await cacheWidgetPhoto(snapshotObject.userId, snapshotObject.coinPhoto); }
    catch { /* Still publish current colors/text; widget explicitly shows that its photo needs refreshing. */ }
  }
  if (revision !== snapshotRevision || signal?.aborted) return; // Discard a superseded or cancelled photo request.
  if (Platform.OS === "ios") {
    try {
      if (V1CECoinRenderer) {
        const ownerSnapshotGeneration = createOwnerSnapshotGeneration();
        const faces: NonNullable<WidgetProfileSnapshot["ownerSnapshotFaces"]> = [];
        const { sobrietyDate, milestoneDisplayFormat } = snapshotObject;
        const milestone = !milestoneDisplayFormat || milestoneDisplayFormat === "automatic"
          ? formatProgress(daysSince(sobrietyDate), "auto", { startDate: sobrietyDate }).toUpperCase()
          : formatMilestoneDuration(sobrietyDate, milestoneDisplayFormat);
        const request = {
          displayName: snapshotObject.displayName,
          milestone,
          coinMotto: snapshotObject.coinMotto,
          selections: snapshotObject.substances.slice(0, 3),
          color: snapshotObject.coinColor,
          numberStyle: snapshotObject.numberStyle,
          width: 1024,
          height: 1024,
        };
        const renderer = V1CECoinRenderer;
        for (const face of ["front", "back", "large-back"] as const) {
          const largeBack = face === "large-back";
          try {
            const path = renderer.renderSnapshot(JSON.stringify({
              ...request,
              ownerSnapshotGeneration,
              showBack: face !== "front",
              hideDefaultFreeFrom: largeBack,
              coinMotto: largeBack && snapshotObject.hideLargeBackMotto ? "" : request.coinMotto,
            }));
            if (path.endsWith(`/v1ce-coin-3d-${ownerSnapshotGeneration}-${face}.png`)) faces.push(face);
          } catch { /* Missing faces fall back to the widget's own rendering. */ }
        }
        if (faces.length) {
          snapshotObject.ownerSnapshotGeneration = ownerSnapshotGeneration;
          snapshotObject.ownerSnapshotFaces = faces;
        }
      }
    } catch { /* Publish profile details even when the renderer is unavailable. */ }
  }

  const snapshot = JSON.stringify(snapshotObject);
  if (Platform.OS === "ios") {
    try {
      // Keep the legacy JSON snapshot and native scalar fields for older readers.
      iosWidgetStorage.set(V1CE_WIDGET_CACHE_KEY, snapshot);
      writeIosWidgetFields(snapshotObject);
      // One complete payload is the atomic source for the new widget renderer.
      iosWidgetStorage.set(V1CE_WIDGET_DESIGN_KEY, snapshot);
      ExtensionStorage.reloadWidget();
      const generation = snapshotObject.ownerSnapshotGeneration;
      if (generation) {
        const previous = publishedOwnerGeneration;
        publishedOwnerGeneration = generation;
        V1CECoinRenderer?.pruneSnapshotRevisions?.(JSON.stringify(previous ? [generation, previous] : [generation]));
      }
    } catch {}
    await AsyncStorage.setItem(V1CE_WIDGET_CACHE_KEY, snapshot);
  } else {
    await AsyncStorage.setItem(V1CE_WIDGET_CACHE_KEY, snapshot);
    if (revision !== snapshotRevision || signal?.aborted) return;
    try { V1CEWidgetData.setSnapshot(snapshot); } catch {}
  }
}

export async function verifyWidgetSharedSnapshot() {
  if (Platform.OS !== "ios") return { ok: true, reason: "ANDROID USES THE ANDROID WIDGET BRIDGE" };
  try {
    const expected = await AsyncStorage.getItem(V1CE_WIDGET_CACHE_KEY);
    if (!expected) return { ok: false, reason: "NO APP SNAPSHOT SAVED" };
    const parsed = JSON.parse(expected) as WidgetProfileSnapshot;
    const ready = iosWidgetStorage.get(IOS_WIDGET_KEYS.ready);
    const sobrietyDate = iosWidgetStorage.get(IOS_WIDGET_KEYS.sobrietyDate);
    const coinColor = iosWidgetStorage.get(IOS_WIDGET_KEYS.coinColor);
    const coinShape = iosWidgetStorage.get(IOS_WIDGET_KEYS.coinShape);
    if (!ready) return { ok: false, reason: "APP GROUP READY FLAG IS MISSING" };
    if (sobrietyDate !== parsed.sobrietyDate) return { ok: false, reason: "WIDGET SOBRIETY DATE DOES NOT MATCH" };
    if (coinColor !== parsed.coinColor) return { ok: false, reason: "WIDGET COIN COLOR DOES NOT MATCH" };
    if (coinShape !== parsed.coinShape) return { ok: false, reason: "WIDGET COIN SHAPE DOES NOT MATCH" };
    if (iosWidgetStorage.get(V1CE_WIDGET_DESIGN_KEY) !== expected) return { ok: false, reason: "WIDGET COIN DESIGN DOES NOT MATCH" };
    if (parsed.coinPhoto && !parsed.coinDesign.photoFile) return { ok: false, reason: "WIDGET PHOTO COULD NOT BE CACHED" };
    return { ok: true, reason: "APP GROUP WIDGET FIELDS MATCH" };
  } catch {
    return { ok: false, reason: "SHARED STORAGE COULD NOT BE READ" };
  }
}

export function getDaysSober(sobrietyDate: string, now = Date.now()) {
  const start = new Date(
    sobrietyDate.includes("T") ? sobrietyDate : sobrietyDate + "T00:00:00",
  ).getTime();
  if (!Number.isFinite(start)) return 0;
  return Math.max(0, Math.floor((now - start) / 86400000));
}

export function getCoinDisplay(days: number) {
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  if (years >= 1) return { value: years, label: years === 1 ? "YEAR" : "YEARS" };
  if (months >= 1) return { value: months, label: months === 1 ? "MONTH" : "MONTHS" };
  return { value: days, label: "DAYS" };
}

export function getAutoContrast(hex: string) {
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return "#FFFFFF";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#000000" : luminance > 0.5 ? "#0A0A0A" : "#FFFFFF";
}
