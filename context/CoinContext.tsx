import React, { createContext, useContext, useCallback, useMemo, useState, type ReactNode } from "react";

type CoinData = {
  days: number;
  color: string;
  displayName: string;
};

type CoinContextValue = {
  coinData: CoinData;
  updateCoinData: (updates: Partial<CoinData>) => void;
};

const CoinContext = createContext<CoinContextValue | null>(null);

export function CoinProvider({ children }: { children: ReactNode }) {
  const [coinData, setCoinData] = useState<CoinData>({ days: 0, color: "#F5D680", displayName: "" });
  const updateCoinData = useCallback((updates: Partial<CoinData>) => {
    setCoinData(prev => {
      const next = { ...prev, ...updates };
      return next.days === prev.days && next.color === prev.color && next.displayName === prev.displayName
        ? prev : next;
    });
  }, []);
  const value = useMemo(() => ({ coinData, updateCoinData }), [coinData, updateCoinData]);
  return <CoinContext.Provider value={value}>{children}</CoinContext.Provider>;
}

export function useCoinContext() {
  const context = useContext(CoinContext);
  if (!context) throw new Error("useCoinContext must be used within CoinProvider");
  return context;
}
