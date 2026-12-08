import { Platform, requireNativeModule, requireNativeViewManager } from "expo-modules-core";

export type CoinRendererSnapshotRequest = {
  displayName: string;
  milestone: string;
  coinMotto: string;
  selections: string[];
  color: string;
  borderColor?: string;
  numberColor?: string;
  showBorder?: boolean;
  snapshotKey?: string;
  widgetRevision?: string;
  numberStyle: string;
  showBack: boolean;
  width: number;
  height: number;
};

type NativeCoinRenderer = {
  renderSnapshot(request: string): string;
  clearSnapshots(): void;
  pruneSnapshotRevisions?(keys: string): void;
  supportsFriendSnapshots?(): boolean;
  pruneFriendSnapshots?(keys: string): void;
};

export const V1CECoinRenderer = Platform.OS === "ios"
  ? requireNativeModule<NativeCoinRenderer>("V1CECoinRenderer")
  : null;

export const V1CECoinView = Platform.OS === "ios"
  ? requireNativeViewManager("V1CECoinRenderer")
  : null;
