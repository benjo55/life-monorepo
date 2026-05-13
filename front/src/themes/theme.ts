import { extendTheme, ThemeConfig } from "@chakra-ui/react";
import { StyleFunctionProps } from "@chakra-ui/theme-tools";

// --- Interfaces personnalisées (inchangées) ---

interface CustomColors {
  primary: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
  };
  blueMode: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
    bg: string;
    card: string;
    text: string;
  };
  secondary: { 500: string };
  background: { light: string; dark: string };
  text: { primary: string; secondary: string; dark: string; muted: string };
  card: { light: string; dark: string; blue: string };
}

const config: ThemeConfig = {
  initialColorMode: "system",
  useSystemColorMode: true,
};

type BlueModeStyleProps = StyleFunctionProps & {
  theme?: StyleFunctionProps["theme"] & { __mode?: string };
};

const theme = extendTheme({
  config,
  colors: <CustomColors>{
    primary: {
      50: "#e6f0fa",
      100: "#b3d1f0",
      200: "#80b2e6",
      300: "#4d93dc",
      400: "#1a74d2",
      500: "#3182ce",
      600: "#00408a",
      700: "#003074",
      800: "#00205e",
      900: "#001048",
    },
    blueMode: {
      50: "#e3f2fd",
      100: "#bbdefb",
      200: "#90caf9",
      300: "#64b5f6",
      400: "#42a5f5",
      500: "#2196f3",
      600: "#1e88e5",
      700: "#1976d2",
      800: "#1565c0",
      900: "#0d47a1",
      bg: "#18325c", // fond principal blue mode
      card: "#244483", // fond des cards
      text: "#bfe6ff", // texte principal
    },
    secondary: { 500: "#0073E6" },
    background: {
      light: "#f9fbfc",
      dark: "#161A23",
    },
    text: {
      primary: "#1a1a1a",
      secondary: "#555",
      dark: "whiteAlpha.900",
      muted: "gray.400",
    },
    card: {
      light: "#fff",
      dark: "#212633",
      blue: "#244483",
    },
  },
  fonts: {
    heading: `'Inter', 'Lato', system-ui, sans-serif`,
    body: `'Inter', 'Lato', system-ui, sans-serif`,
  },
  fontSizes: {
    xs: "12px",
    sm: "13px",
    md: "15px",
    lg: "17px",
    xl: "20px",
    "2xl": "24px",
    "3xl": "30px",
    "4xl": "38px",
    "5xl": "48px",
    "6xl": "60px",
  },
  textStyles: {
    h1: {
      fontSize: ["lg", "xl", "2xl"],
      fontWeight: "900",
      color: ["gray.900", "whiteAlpha.900"],
      letterSpacing: "-1px",
    },
    h2: {
      fontSize: ["md", "lg", "xl"],
      fontWeight: "700",
      color: ["gray.800", "gray.100"],
      letterSpacing: "-0.5px",
    },
    p: {
      fontSize: ["sm", "md"],
      color: ["gray.800", "gray.100"],
      lineHeight: "1.7",
    },
    label: {
      fontSize: ["xs", "sm"],
      color: ["gray.600", "gray.400"],
      fontWeight: "600",
      textTransform: "uppercase",
      letterSpacing: "0.04em",
    },
  },
  styles: {
    global: (props: BlueModeStyleProps) => {
      const isBlue = props.theme?.__mode === "blue";
      return {
        body: {
          bg: isBlue
            ? "#18325c"
            : props.colorMode === "light"
              ? "background.light"
              : "background.dark",
          color: isBlue
            ? "#bfe6ff"
            : props.colorMode === "light"
              ? "text.primary"
              : "text.dark",
          fontFamily: "'Inter', 'Lato', system-ui, sans-serif",
          fontWeight: "400",
          fontSize: "15px",
          minHeight: "100vh",
        },
        "#root": {
          bg: isBlue
            ? "#18325c"
            : props.colorMode === "light"
              ? "background.light"
              : "background.dark",
          minHeight: "100vh",
        },
        "*": {
          fontFamily: "'Inter', 'Lato', system-ui, sans-serif",
        },
      };
    },
  },
  components: {
    Button: {
      baseStyle: {
        borderRadius: "md",
        fontWeight: "700",
        fontFamily: "heading",
      },
      variants: {
        primary: (props: BlueModeStyleProps) => {
          const isBlue = props.theme?.__mode === "blue";
          return {
            bg: isBlue
              ? "blueMode.500"
              : props.colorMode === "light"
                ? "primary.500"
                : "primary.400",
            color: "white",
            _hover: {
              bg: isBlue
                ? "blueMode.600"
                : props.colorMode === "light"
                  ? "primary.400"
                  : "primary.300",
            },
            _active: {
              bg: isBlue
                ? "blueMode.700"
                : props.colorMode === "light"
                  ? "primary.600"
                  : "primary.500",
            },
          };
        },
        outline: (props: BlueModeStyleProps) => {
          const isBlue = props.theme?.__mode === "blue";
          return {
            borderRadius: "md",
            borderWidth: "1.5px",
            color: isBlue
              ? "blueMode.200"
              : props.colorMode === "light"
                ? "primary.700"
                : "white",
            borderColor: isBlue
              ? "blueMode.200"
              : props.colorMode === "light"
                ? "primary.700"
                : "white",
            bg: isBlue
              ? "blueMode.800"
              : props.colorMode === "light"
                ? "white"
                : "gray.800",
            _hover: {
              bg: isBlue
                ? "blueMode.700"
                : props.colorMode === "light"
                  ? "primary.700"
                  : "white",
              color: isBlue
                ? "white"
                : props.colorMode === "light"
                  ? "white"
                  : "primary.700",
            },
          };
        },
      },
      defaultProps: {
        variant: "primary",
      },
    },
    Card: {
      baseStyle: (props: BlueModeStyleProps) => {
        const isBlue = props.theme?.__mode === "blue";
        return {
          bg: isBlue
            ? "card.blue"
            : props.colorMode === "light"
              ? "card.light"
              : "card.dark",
          color: isBlue
            ? "text.primary"
            : props.colorMode === "light"
              ? "text.primary"
              : "text.dark",
          borderRadius: "2xl",
          boxShadow: isBlue
            ? "0 2px 12px 0 rgba(24,50,92,0.45)"
            : props.colorMode === "light"
              ? "lg"
              : "0 2px 12px 0 rgba(0,0,0,0.45)",
          border: isBlue
            ? "1.5px solid #355da3"
            : props.colorMode === "light"
              ? "1px solid #f3f6f8"
              : "1px solid rgba(255,255,255,0.04)",
        };
      },
    },
    Heading: {
      baseStyle: (props: BlueModeStyleProps) => {
        const isBlue = props.theme?.__mode === "blue";
        return {
          fontFamily: "heading",
          fontWeight: "900",
          color: isBlue
            ? "blueMode.text"
            : props.colorMode === "light"
              ? "gray.900"
              : "whiteAlpha.900",
          letterSpacing: "-1px",
        };
      },
      sizes: {
        xl: { fontSize: ["2xl", "3xl", "4xl"] },
      },
    },
    Text: {
      baseStyle: (props: BlueModeStyleProps) => {
        const isBlue = props.theme?.__mode === "blue";
        return {
          fontFamily: "body",
          color: isBlue
            ? "blueMode.text"
            : props.colorMode === "light"
              ? "gray.800"
              : "gray.100",
          fontSize: "md",
        };
      },
    },
    FormLabel: {
      baseStyle: (props: BlueModeStyleProps) => {
        const isBlue = props.theme?.__mode === "blue";
        return {
          fontFamily: "body",
          fontWeight: "600",
          fontSize: "sm",
          color: isBlue
            ? "blueMode.100"
            : props.colorMode === "light"
              ? "gray.600"
              : "gray.400",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
        };
      },
    },
    Input: {
      baseStyle: {
        fontFamily: "body",
        fontSize: "md",
      },
    },
    // Ajoute d'autres composants ici si besoin
  },
});

export default theme;
