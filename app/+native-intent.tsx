/**
 * Normalizes URLs delivered by iOS/Android before Expo Router resolves them.
 * WidgetKit launches V1CE with v1ce://widget. That intent must always open
 * Home. The separate v1ce://customize intent continues to open coin settings.
 * Keeping stable native URLs independent of file-system routes lets us
 * reorganize tabs without breaking widgets already installed on Home Screen.
 */
export function redirectSystemPath({
  path,
}: {
  path: string;
  initial: boolean;
}) {
  try {
    const normalized = String(path || "").toLowerCase();

    if (
      normalized === "widget" ||
      normalized === "/widget" ||
      normalized === "v1ce://widget" ||
      normalized === "v1ce:///widget"
    ) {
      return "/(tabs)";
    }

    if (
      normalized === "customize" ||
      normalized === "/customize" ||
      normalized === "v1ce://customize" ||
      normalized === "v1ce:///customize"
    ) {
      return "/(tabs)/customize";
    }

    return path;
  } catch {
    return "/(tabs)";
  }
}
