import React, { createContext, useContext, useState } from 'react';

interface TelemetryDirectoryContextType {
  telemetryDirectory: string;
  setTelemetryDirectory: (dir: string) => void;
}

const TelemetryDirectoryContext = createContext<TelemetryDirectoryContextType | undefined>(undefined);

export const TelemetryDirectoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [telemetryDirectory, setTelemetryDirectory] = useState<string>('/public');
  return (
    <TelemetryDirectoryContext.Provider value={{ telemetryDirectory, setTelemetryDirectory }}>
      {children}
    </TelemetryDirectoryContext.Provider>
  );
};

export function useTelemetryDirectory() {
  const ctx = useContext(TelemetryDirectoryContext);
  if (!ctx) throw new Error('useTelemetryDirectory must be used within a TelemetryDirectoryProvider');
  return ctx;
} 