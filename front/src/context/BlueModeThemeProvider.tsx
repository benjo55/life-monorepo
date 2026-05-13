import { ChakraProvider, extendTheme } from "@chakra-ui/react";
import theme from "../themes/theme";
import { useBlueMode } from "./BlueModeContext";
import { ReactNode } from "react";

const BlueModeThemeProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { mode } = useBlueMode();

  const dynamicTheme = extendTheme({
    ...theme,
    __mode: mode, // <--- Ajout de la clé custom pour le styles.global
    colors: {
      ...theme.colors,
      ...(mode === "blue"
        ? {
            background: { light: "#18325c", dark: "#18325c" },
            card: { light: "#244483", dark: "#244483" },
            text: { primary: "#bfe6ff", dark: "#bfe6ff", secondary: "#80b2e6" },
            primary: theme.colors.blueMode,
          }
        : {}),
    },
    styles: {
      ...theme.styles,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      global: (props: any) => {
        const isBlue = props.theme?.__mode === "blue";
        const baseGlobal = theme.styles.global(props);
        return {
          ...baseGlobal,
          body: {
            ...baseGlobal.body,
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
        };
      },
    },
  });

  return <ChakraProvider theme={dynamicTheme}>{children}</ChakraProvider>;
};

export default BlueModeThemeProvider;
