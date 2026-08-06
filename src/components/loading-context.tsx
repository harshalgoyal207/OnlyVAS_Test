"use client";

import { createContext, useContext, useState } from "react";

const LoadingContext = createContext({
  isReady: false,
  setReady: (ready: boolean) => {}
});

export const LoadingProvider = ({ children }: { children: React.ReactNode }) => {
  const [isReady, setReady] = useState(false);
  return (
    <LoadingContext.Provider value={{ isReady, setReady }}>
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoading = () => useContext(LoadingContext);
