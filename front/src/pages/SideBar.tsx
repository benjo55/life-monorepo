import {
  Box,
  List,
  ListIcon,
  ListItem,
  useColorModeValue,
} from "@chakra-ui/react";
import { useNavigate, useLocation } from "react-router-dom";
import { useBlueMode } from "../context/BlueModeContext";
import { useUnsavedChanges } from "../context/UnsavedChangesContext";
import { sideBarItems } from "./SideBarItems";

interface SideBarProps {
  onClose: () => void;
}

const SideBar: React.FC<SideBarProps> = ({ onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { mode } = useBlueMode();
  const { confirmNavigation } = useUnsavedChanges();

  // Couleurs des icônes
  const blue = useColorModeValue("blue.600", "blue.200");
  const red = useColorModeValue("red.500", "red.300");
  const green = useColorModeValue("green.500", "green.200");
  const yellow = useColorModeValue("yellow.500", "yellow.300");
  const gray = useColorModeValue("gray.700", "gray.200");
  const iconColors = { blue, red, green, yellow, gray };

  // Couleurs pré-calculées pour éviter les hooks dans la boucle
  const activeBg = useColorModeValue("primary.100", "primary.700");
  const hoverBg = useColorModeValue("primary.200", "primary.800");
  const activeColor = useColorModeValue("primary.700", "primary.100");

  // Fond et texte du sidebar
  const bgLight = useColorModeValue("background.light", "background.dark");
  const textLight = useColorModeValue("gray.900", "gray.200");
  const bg = mode === "blue" ? "blue.900" : bgLight;
  const textColor = mode === "blue" ? "white" : textLight;

  const safeNavigate = async (path: string, label: string) => {
    const ok = await confirmNavigation(label);
    if (!ok) return;
    onClose();
    navigate(path);
  };

  return (
    <Box p={3} bg={bg} color={textColor} minH="100vh" w={250} boxShadow="md">
      <List spacing={0}>
        {sideBarItems.map((item, index) => {
          const isActive = location.pathname === item.route;
          const iconColor =
            mode === "blue"
              ? "white"
              : (iconColors[item.color as keyof typeof iconColors] ?? gray);

          return (
            <ListItem
              key={index}
              onClick={() => safeNavigate(item.route, item.label)}
              display="flex"
              alignItems="center"
              borderRadius="md"
              bg={isActive ? activeBg : "transparent"}
              _hover={{ bg: hoverBg, cursor: "pointer" }}
              px={0}
              py={0}
              transition="background 0.2s"
            >
              <ListIcon as={item.icon} color={iconColor} boxSize={6} />
              <span
                style={{
                  flex: 1,
                  color: isActive
                    ? mode === "blue"
                      ? "#fff"
                      : activeColor
                    : "inherit",
                  fontWeight: isActive ? "bold" : 500,
                  textDecoration: "none",
                  fontSize: "0.97em",
                }}
              >
                {item.label}
              </span>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
};

export default SideBar;
