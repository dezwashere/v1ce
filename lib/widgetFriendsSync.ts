import AsyncStorage from "@react-native-async-storage/async-storage";
import { LOUNGE_PREVIEW_ENABLED, LOUNGE_PREVIEW_FRIENDS } from "./loungePreviewData";
import { writeWidgetFriends } from "./widgetCache";

// The isolated Design Test widget mirrors the same selected Preview Friends
// shown in Home/Lounge. No real friend records or production writes are used.
export async function refreshWidgetFriendsForUser(_userId: string): Promise<void> {
  if (!LOUNGE_PREVIEW_ENABLED || _userId !== "local-design-test") return;

  const saved = await AsyncStorage.getItem("v1ce_widget_friends_preview");
  let selection: string[] = LOUNGE_PREVIEW_FRIENDS.slice(0, 3).map((friend) => friend.id);
  if (saved !== null) {
    try {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        selection = parsed
          .filter((id): id is string =>
            typeof id === "string" && LOUNGE_PREVIEW_FRIENDS.some((friend) => friend.id === id))
          .slice(0, 3);
      }
    } catch { /* Use the same default preview selection as Home/Lounge. */ }
  }

  if (!selection.length) {
    selection = LOUNGE_PREVIEW_FRIENDS.slice(0, 3).map((friend) => friend.id);
  }

  const friends = selection.flatMap((id) => {
    const friend = LOUNGE_PREVIEW_FRIENDS.find((item) => item.id === id);
    return friend ? [{
      id: friend.id,
      name: friend.name,
      avatar: "",
      avatarSeed: friend.avatarSeed,
      sobrietyDate: null,
    }] : [];
  });
  await writeWidgetFriends(friends);
}
