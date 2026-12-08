import React, { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

export type PreviewTier = "account" | "free" | "premium";
type PremiumContextValue = {
  isPremium: boolean;
  previewTier: PreviewTier;
  setPreviewTier: (tier: PreviewTier) => void;
  isPreview: boolean;
};
const PremiumContext = createContext<PremiumContextValue | null>(null);

export function PremiumProvider({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth();
  const [preview, setPreview] = useState<{ userId: string | null; tier: PreviewTier }>({ userId: null, tier: "account" });
  const previewTier = __DEV__ && preview.userId === (user?.id || null) ? preview.tier : "account";
  const isPreview = previewTier !== "account";
  const isPremium = isPreview ? previewTier === "premium" : !!profile?.is_premium;
  const value = useMemo(() => ({
    isPremium, isPreview, previewTier,
    setPreviewTier: (tier: PreviewTier) => {
      if (__DEV__) setPreview({ userId: user?.id || null, tier });
    },
  }), [isPremium, isPreview, previewTier, user?.id]);
  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}
export function usePremium() {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error("usePremium must be used within PremiumProvider");
  return ctx;
}
