import { tableAnatomy } from "@chakra-ui/anatomy";
import { createMultiStyleConfigHelpers, defineStyle } from "@chakra-ui/react";

const { definePartsStyle, defineMultiStyleConfig } =
  createMultiStyleConfigHelpers(tableAnatomy.keys);

const xl = defineStyle({
  fontSize: "lg",
  px: "4",
  h: "12",
});

const sizes = {
  xl: definePartsStyle({ th: xl, td: xl, caption: xl }),
};

export const tableTheme = defineMultiStyleConfig({ sizes });
