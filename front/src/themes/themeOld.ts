import { extendTheme, ThemeConfig } from "@chakra-ui/react";
import "@fontsource/lato/300.css"; // Poids 300 (light)
import "@fontsource/lato/400.css"; // Poids 400 (normal)
import "@fontsource/lato/700.css"; // Poids 700 (bold)

const config: ThemeConfig = {
  initialColorMode: "system",
};

const theme = extendTheme({
  config,
  colors: {
    primary: {
      500: "#0050A0", // Bleu principal ITA
      400: "#0073E6", // Bleu clair pour contrastes
    },
    background: "#F4F7FA", // Fond clair
    text: {
      primary: "#333333", // Texte principal
      secondary: "#555555", // Texte secondaire
    },
  },
  fonts: {
    heading: "'Lato', sans-serif", // ✅ Utilisation de Lato pour les titres
    body: "'Lato', sans-serif", // ✅ Utilisation de Lato pour le contenu
  },
  fontSizes: {
    xs: "12px",
    sm: "14px",
    md: "16px",
    lg: "18px",
    xl: "20px",
    "2xl": "24px",
    "3xl": "28px",
    "4xl": "32px",
  },
  textStyles: {
    h1: {
      fontSize: ["24px", "32px"], // Mobile, puis Desktop
      fontWeight: "bold",
      color: "text.primary",
    },
    h2: {
      fontSize: ["20px", "28px"],
      fontWeight: "semibold",
      color: "text.secondary",
    },
    p: {
      fontSize: ["14px", "16px"],
      color: "text.primary",
    },
  },
});

export default theme;
