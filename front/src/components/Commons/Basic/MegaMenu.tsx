import {
  Box,
  Button,
  Link as ChakraLink,
  Flex,
  HStack,
  Icon,
  Stack,
  Text,
  useBreakpointValue,
  useColorModeValue,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useBlueMode } from "../../../context/BlueModeContext";
// 👇 AJOUTE ceci :

export interface MenuItem {
  label: string;
  href: string;
  icon?: React.ElementType;
  color?: string;
}
export interface MenuColumn {
  title: string;
  items: MenuItem[];
}
export interface MegaMenuProps {
  label: string;
  columns: MenuColumn[];
}
const SPACER_HEIGHT = 14; // px

const MegaMenu: React.FC<MegaMenuProps> = ({ label, columns }) => {
  // 👇 AJOUT CONTEXT
  const { mode } = useBlueMode();

  // Utilise le blue mode du theme.ts
  const blueBg = "#18325c";
  const blueCard = "#244483";
  const blueText = "#bfe6ff";
  const bgLight = useColorModeValue("white", "gray.800");
  const borderLight = useColorModeValue("gray.200", "whiteAlpha.300");
  const textLight = useColorModeValue("brand.700", "white");
  const activeLight = useColorModeValue("white", "brand.500");
  const hoverLight = useColorModeValue("blue.300", "blue.600");
  const bg = mode === "blue" ? blueCard : bgLight;
  const border = mode === "blue" ? blueBg : borderLight;
  const textColor = mode === "blue" ? blueText : textLight;
  const activeUnderline = mode === "blue" ? blueText : activeLight;
  const buttonHoverBg = mode === "blue" ? "#18325c" : hoverLight;

  const isDesktop = useBreakpointValue({ base: false, md: true });

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  return (
    <Box
      position="relative"
      display="inline-block"
      onMouseEnter={isDesktop ? () => setOpen(true) : undefined}
      onMouseLeave={isDesktop ? () => setOpen(false) : undefined}
    >
      {/* BOUTON */}
      <Button
        _hover={{ bg: buttonHoverBg, color: blueText }}
        _focus={{ boxShadow: "outline" }}
        px={4}
        fontWeight="bold"
        onClick={isDesktop ? undefined : () => setOpen((o) => !o)}
        onMouseEnter={isDesktop ? () => setOpen(true) : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        borderBottom={`2px solid ${open ? activeUnderline : "transparent"}`}
        zIndex={12}
        position="relative"
        bg={mode === "blue" ? blueCard : undefined}
        color={mode === "blue" ? blueText : undefined}
      >
        {label}
      </Button>

      {/* SPACER */}
      {open && isDesktop && (
        <Box
          height={`${SPACER_HEIGHT}px`}
          width="100%"
          position="absolute"
          left={0}
          top="100%"
          zIndex={11}
          pointerEvents="auto"
        />
      )}

      {/* MENU */}
      <Box
        position="absolute"
        left="50%"
        transform="translateX(-50%)"
        zIndex={10}
        top={`calc(100% + ${SPACER_HEIGHT}px)`}
        minW={{ base: "90vw", md: "600px" }}
        maxW="90vw"
        opacity={open ? 1 : 0}
        visibility={open ? "visible" : "hidden"}
        pointerEvents={open ? "auto" : "none"}
        bg={bg}
        borderColor={border}
        borderWidth="1px"
        boxShadow="lg"
        p={6}
        rounded="xl"
        overflowX="auto"
        style={{
          transition:
            "opacity 0.15s cubic-bezier(0.4,0,0.2,1), visibility 0.13s",
        }}
        onMouseEnter={isDesktop ? () => setOpen(true) : undefined}
      >
        <Flex
          gap={10}
          wrap={{ base: "wrap", md: "nowrap" }}
          direction={{ base: "column", md: "row" }}
        >
          {columns.map((column, index) => (
            <Box key={index} minW="150px">
              <Text fontWeight="bold" mb={2} color={textColor}>
                {column.title}
              </Text>
              <Stack spacing={1}>
                {column.items.map((item, idx) => (
                  <ChakraLink
                    key={idx}
                    as={RouterLink}
                    to={item.href}
                    _hover={{
                      textDecoration: "underline",
                      color: mode === "blue" ? blueText : textColor,
                    }}
                    color={textColor}
                    display="flex"
                    alignItems="center"
                    onClick={() => setOpen(false)}
                  >
                    <HStack spacing={2}>
                      {item.icon && (
                        <Icon as={item.icon} color={item.color} boxSize={4} />
                      )}
                      <span>{item.label}</span>
                    </HStack>
                  </ChakraLink>
                ))}
              </Stack>
            </Box>
          ))}
        </Flex>
      </Box>
    </Box>
  );
};

export default MegaMenu;
