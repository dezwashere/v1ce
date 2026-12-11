import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const REMOTE_SUPABASE_URL = "https://gvvnixltrfyhsmakdqgm.supabase.co";
const REMOTE_SUPABASE_ANON_KEY = "sb_publishable_cxaVNv_FUG-bmaP8oE5tDQ_DVkoyl8Y";
const LOCAL_SUPABASE_URL = "http://127.0.0.1:54321";
const LOCAL_SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";

// Use the configured Supabase project for native auth. Local Supabase remains available only via explicit env overrides.
const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL || REMOTE_SUPABASE_URL;
const SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || REMOTE_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/** Live table names mapped from Base44 entity names in V1CE_Code.txt / V1CE_daea.txt */
export const TABLES = {
  SobrietyProfile: "profiles",
  FriendConnection: "friend_connections",
  BlockedUser: "blocked_users",
  LoungeChatMessage: "lounge_messages",
  GiveawayEntry: "giveaway_entries",
} as const;

export type SobrietyProfile = {
  id?: string;
  user_id?: string;
  email: string;
  display_name: string;
  sobriety_date: string;
  birthday?: string | null;
  zodiac_sign?: string | null;
  substances: string[];
  coin_color: string;
  coin_shape: string;
  coin_shape_path?: string | null;
  coin_background?: string;
  coin_background_color?: string;
  number_style: string;
  coin_show_border: boolean;
  coin_border_color: string;
  coin_number_color: string;
  coin_photo: string;
  coin_image_only: boolean;
  coin_motto: string;
  coin_back_icon?: "none" | "mountain" | "palm" | "smiley" | "clover" | "butterfly" | "wave";
  personal_quote?: string | null;
  avatar_url: string;
  gifted_count: number;
  is_premium: boolean;
  show_coin?: boolean;
  status_note?: string;
  default_avatar_seed?: string;
  coin_balance: number;
  created_at?: string;
};

export type FriendProfile = {
  id: string;
  display_name?: string | null;
  sobriety_date?: string | null;
  birthday?: string | null;
  personal_quote?: string | null;
  default_avatar_seed?: string | null;
  avatar_url?: string | null;
  coin_shape?: string | null;
  coin_color?: string | null;
  coin_motto?: string | null;
  show_coin?: boolean | null;
};

export type FriendConnection = {
  id: string;
  requester_id?: string;
  recipient_id?: string;
  requester_email: string;
  recipient_email: string;
  requester_name: string;
  recipient_name: string;
  requester_avatar?: string | null;
  recipient_avatar?: string | null;
  requester_avatar_seed?: string | null;
  recipient_avatar_seed?: string | null;
  friend_profile?: FriendProfile | null;
  status: "pending" | "accepted" | "rejected" | "declined" | "blocked" | string;
  is_active_in_lounge?: boolean;
  created_at: string;
};

export type BlockedUser = {
  id: string;
  blocker_id?: string;
  blocked_id?: string;
  blocker_email: string;
  blocked_email: string;
  created_at: string;
};

export type LoungeChatMessage = {
  id: string;
  sender_id?: string;
  body?: string;
  message?: string;
  sender_name: string;
  display_name?: string | null;
  avatar_url?: string | null;
  default_avatar_seed?: string | null;
  photo_url?: string | null;
  photo_path?: string | null;
  message_type?: "regular" | "birthday_announcement" | "birthday_response" | string;
  related_friend?: string | null;
  created_at: string;
};

export type GiveawayEntry = {
  id: string;
  email: string;
  entered_by_email?: string | null;
  is_winner: boolean;
  giveaway_month: string;
  created_at?: string;
};

export const defaultProfileFields = {
  coin_color: "#F5D680",
  coin_shape: "circle",
  number_style: "roboto",
  coin_show_border: true,
  coin_border_color: "",
  coin_number_color: "",
  coin_photo: "",
  coin_image_only: false,
  coin_motto: "",
  coin_back_icon: "none",
  personal_quote: "",
  coin_background: "solid",
  coin_background_color: "#F5D680",
  coin_shape_path: "",
  avatar_url: "",
  gifted_count: 0,
  is_premium: false,
  show_coin: true,
  default_avatar_seed: "MIA",
  coin_balance: 0,
  substances: [] as string[],
};
