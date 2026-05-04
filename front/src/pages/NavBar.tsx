import {
  Button,
  HStack,
  Image,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/images/logo.png";
import ColorModeSwitch from "../life/components/Commons/Basic/ColorModeSwitch";
import MegaMenu from "../life/components/Commons/Basic/MegaMenu";
import SearchInput from "../life/components/Commons/SearchInput";
import { useAuth } from "../life/context/AuthContext";
import useQueryStore from "../life/storeQuery";
import { getMegaMenuColumns } from "../life/utils/menuUtils";
import PageSize from "../life/utils/PageSize";
import { MdPerson, MdInvertColors } from "react-icons/md";
import { useBlueMode } from "../life/context/BlueModeContext";
import { useUnsavedChanges } from "../life/context/UnsavedChangesContext";

const NavBar = () => {
  const endpoint = useQueryStore((s) => s.endpoint);
  const { user, logout } = useAuth();
  const megaMenuColumns = getMegaMenuColumns();
  const navigate = useNavigate();
  const { mode, toggleMode } = useBlueMode();
  const { confirmNavigation } = useUnsavedChanges();

  const textColor = useColorModeValue("gray.800", "white");
  const buttonBg = useColorModeValue("blue.500", "blue.300");
  const buttonTextColor = useColorModeValue("white", "gray.900");

  const safeNavigate = async (path: string, label?: string) => {
    const ok = await confirmNavigation(label);
    if (ok) navigate(path);
  };

  const handleLogout = async () => {
    const ok = await confirmNavigation("Déconnexion");
    if (!ok) return;
    logout();
    navigate("/login");
  };

  return (
    <HStack padding="10px" spacing={4} justifyContent="space-between">
      <Image
        src={logo}
        boxSize="60px"
        objectFit={"cover"}
        onClick={() => safeNavigate("/", "Accueil")}
        style={{ cursor: "pointer" }}
      />
      <PageSize />
      <SearchInput endpoint={endpoint} />
      <MegaMenu label="Accès Rapide" columns={megaMenuColumns} />
      <ColorModeSwitch />
      <Button
        onClick={toggleMode}
        leftIcon={<MdInvertColors />}
        variant={mode === "blue" ? "solid" : "outline"}
        colorScheme={mode === "blue" ? undefined : "gray"}
        bg={mode === "blue" ? "#244483" : undefined}
        color={mode === "blue" ? "#bfe6ff" : undefined}
        _hover={
          mode === "blue"
            ? { bg: "#18325c", color: "#bfe6ff" }
            : { bg: "gray.700", color: "white" }
        }
        fontWeight="bold"
      >
        {mode === "light" && "Clair"}
        {mode === "dark" && "Sombre"}
        {mode === "blue" && "Bleu"}
      </Button>

      {user ? (
        <HStack spacing={3}>
          <HStack color={textColor} spacing={1}>
            <MdPerson size={20} />
            <Text fontWeight="bold">{user.username}</Text>
          </HStack>
          <Button onClick={handleLogout}>Déconnexion</Button>
        </HStack>
      ) : (
        <Button
          bg={buttonBg}
          color={buttonTextColor}
          _hover={{ bg: useColorModeValue("blue.600", "blue.400") }}
          onClick={() => safeNavigate("/login", "Connexion")}
        >
          Connexion
        </Button>
      )}
    </HStack>
  );
};

export default NavBar;
