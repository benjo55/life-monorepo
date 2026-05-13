import { HStack, Switch, Text, useColorMode } from "@chakra-ui/react";

const ColorModeSwitch = () => {
  const { toggleColorMode, colorMode } = useColorMode();
  return (
    <HStack>
      <Switch
        id="switch"
        colorScheme="blue"
        isChecked={colorMode === "dark"}
        onChange={toggleColorMode}
      />
      <Text whiteSpace={"nowrap"}>
        {colorMode === "dark" ? "Mode Sombre" : "Mode Clair"}
      </Text>
    </HStack>
  );
};

export default ColorModeSwitch;
