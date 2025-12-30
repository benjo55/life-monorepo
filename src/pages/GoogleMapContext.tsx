import React, { createContext, useContext } from "react";
import { LoadScript } from "@react-google-maps/api";

const GoogleMapsContext = createContext({});

export const GoogleMapsProvider: React.FC<{
  apiKey: string;
  children: React.ReactNode;
}> = ({ apiKey, children }) => {
  return <LoadScript googleMapsApiKey={apiKey}>{children}</LoadScript>;
};

export const useGoogleMaps = () => useContext(GoogleMapsContext);
