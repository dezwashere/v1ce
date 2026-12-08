import { createContext, useCallback, useContext, useState, useEffect, useMemo, useRef, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase, TABLES, type SobrietyProfile } from "@/lib/supabase";
import { writeWidgetProfileSnapshot } from "@/lib/widgetCache";
import { refreshWidgetFriendsForUser } from "@/lib/widgetFriendsSync";
import { LOUNGE_PREVIEW_ENABLED } from "@/lib/loungePreviewData";
import { LOCAL_DESIGN_TEST_PROFILE } from "@/lib/localDesignTestProfile";

interface AuthContextType {
  user: { email: string; id: string } | null;
  profile: SobrietyProfile | null;
  isLoading: boolean;
  setProfile: (p: SobrietyProfile | null) => void;
  captureProfileIdentity: () => () => boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  isLoading: true,
  setProfile: () => {},
  captureProfileIdentity: () => () => false,
  signOut: async () => {},
  refreshProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);

async function loadProfileByIdentity(userId?: string, email?: string) {
  if (userId) {
    const { data } = await supabase.from(TABLES.SobrietyProfile).select("*").eq("id", userId).maybeSingle();
    if (data) return data as SobrietyProfile;
  }
  if (email) {
    const { data } = await supabase.from(TABLES.SobrietyProfile).select("*").eq("email", email).maybeSingle();
    if (data) return data as SobrietyProfile;
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ email: string; id: string } | null>(null);
  const [profile, setProfileState] = useState<SobrietyProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const authGeneration = useRef(0);
  const sessionIdentity = useRef<{ id: string; email?: string } | null>(null);
  const activeUser = useRef<AuthContextType["user"]>(null);
  const signingOut = useRef(false);
  const setProfile = useCallback((next: SobrietyProfile | null) => {
    setProfileState(next);
  }, []);
  const publishUser = useCallback((next: AuthContextType["user"]) => {
    if (activeUser.current?.id !== next?.id || activeUser.current?.email !== next?.email) {
      activeUser.current = next;
    }
    setUser(activeUser.current);
  }, []);

  const clearOwner = useCallback(async () => {
    authGeneration.current++;
    sessionIdentity.current = null;
    publishUser(null);
    setProfile(null);
    setIsLoading(false);
    await Promise.all([
      writeWidgetProfileSnapshot(null),
      AsyncStorage.multiRemove(["v1ce_email", "v1ce_onboarding_version"]),
    ]);
  }, [publishUser, setProfile]);

  useEffect(() => {
    if (!profile || !activeUser.current || activeUser.current !== user || signingOut.current) return;
    void writeWidgetProfileSnapshot(profile).catch((error) => {
      console.warn("Could not write V1CE widget profile snapshot", error);
    });
  }, [profile]);

  useEffect(() => {
    if (!user?.id || !profile?.sobriety_date) return;
    // Widget friends must refresh even when the Friends tab is never opened.
    void refreshWidgetFriendsForUser(user.id).catch((error) => {
      console.warn("Could not refresh V1CE widget friends", error);
    });
  }, [user?.id, profile?.sobriety_date]);

  const captureProfileIdentity = useCallback(() => {
    const generation = authGeneration.current;
    return () =>
      !!user && !signingOut.current && generation === authGeneration.current && user === activeUser.current;
  }, [user]);

  const refreshProfile = useCallback(async () => {
    const isCurrent = captureProfileIdentity();
    if (!user || !isCurrent()) return;
    const email = user.email || (await AsyncStorage.getItem("v1ce_email")) || "";
    if (!isCurrent()) return;
    const loaded = await loadProfileByIdentity(user.id, email);
    if (isCurrent()) setProfile(loaded);
  }, [user, captureProfileIdentity, setProfile]);

  useEffect(() => {
    if (LOUNGE_PREVIEW_ENABLED) {
      publishUser({ email: LOCAL_DESIGN_TEST_PROFILE.email, id: LOCAL_DESIGN_TEST_PROFILE.id || "local-design-test" });
      setProfile(LOCAL_DESIGN_TEST_PROFILE);
      setIsLoading(false);
      return;
    }

    let mounted = true;
    const isCurrent = (generation: number) =>
      mounted && !signingOut.current && generation === authGeneration.current;
    const initialGeneration = authGeneration.current;
    const init = async () => {
      let {
        data: { session },
      } = await supabase.auth.getSession();
      const guestEmail = (await AsyncStorage.getItem("v1ce_email")) || "";
      if (!session && isCurrent(initialGeneration)) {
        const { data } = await supabase.auth.signInAnonymously();
        session = data.session;
      }
      if (!isCurrent(initialGeneration)) {
        if (mounted && (signingOut.current || !sessionIdentity.current)) setIsLoading(false);
        return;
      }
      if (session?.user?.id) {
        sessionIdentity.current = { id: session.user.id, email: session.user.email };
        const email = session.user.email || guestEmail;
        publishUser({ email, id: session.user.id });
        const loaded = await loadProfileByIdentity(session.user.id, email);
        if (isCurrent(initialGeneration)) setProfile(loaded || (LOUNGE_PREVIEW_ENABLED ? LOCAL_DESIGN_TEST_PROFILE : null));
      } else if (guestEmail) {
        publishUser({ email: guestEmail, id: guestEmail });
        const loaded = await loadProfileByIdentity(undefined, guestEmail);
        if (isCurrent(initialGeneration)) setProfile(loaded || (LOUNGE_PREVIEW_ENABLED ? LOCAL_DESIGN_TEST_PROFILE : null));
      }
      if (isCurrent(initialGeneration) || (mounted && (signingOut.current || !sessionIdentity.current))) setIsLoading(false);
    };
    init();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted || signingOut.current) return;
      const nextUser = session?.user;
      if (event === "SIGNED_OUT" || (!nextUser && sessionIdentity.current)) {
        void clearOwner().catch((error) => {
          console.warn("Could not clear V1CE owner state on session loss", error);
        });
        return;
      }
      if (!nextUser) return;
      if (nextUser.id !== sessionIdentity.current?.id || nextUser.email !== sessionIdentity.current?.email) {
        sessionIdentity.current = { id: nextUser.id, email: nextUser.email };
        authGeneration.current++;
        // Reject callbacks from the previous render while storage resolves the incoming identity.
        activeUser.current = null;
      }
      const generation = authGeneration.current;
      AsyncStorage.getItem("v1ce_email").then((stored) => {
        if (!isCurrent(generation)) return;
        const email = nextUser.email || stored || "";
        publishUser({ email, id: nextUser.id });
        loadProfileByIdentity(nextUser.id, email).then((loaded) => {
          if (!isCurrent(generation)) return;
          setProfile(loaded || (LOUNGE_PREVIEW_ENABLED ? LOCAL_DESIGN_TEST_PROFILE : null));
          if (generation !== initialGeneration) setIsLoading(false);
        });
      });
    });
    return () => {
      mounted = false;
      authGeneration.current++;
      subscription.unsubscribe();
    };
  }, [clearOwner, publishUser, setProfile]);

  const signOut = useCallback(async () => {
    signingOut.current = true;
    try {
      const [cleanup, logout] = await Promise.allSettled([clearOwner(), supabase.auth.signOut()]);
      if (cleanup.status === "rejected") throw cleanup.reason;
      if (logout.status === "rejected") throw logout.reason;
    } finally {
      signingOut.current = false;
    }
  }, [clearOwner]);

  const value = useMemo(
    () => ({ user, profile, isLoading, setProfile, captureProfileIdentity, signOut, refreshProfile }),
    [user, profile, isLoading, setProfile, captureProfileIdentity, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
