import { useState } from "react";
import {
  Box,
  Button,
  Grid,
  GridItem,
  useColorModeValue,
} from "@chakra-ui/react";
import { HamburgerIcon } from "@chakra-ui/icons";
import { Outlet } from "react-router";
import NavBar from "./NavBar";
import SideBar from "./SideBar";
import { useBlueMode } from "../context/BlueModeContext";

const SIDEBAR_WIDTH = "240px"; // Change la largeur ici

const HomePage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { mode } = useBlueMode();
  const blueBg = "#18325c";
  const sideBarBgLight = useColorModeValue(
    "background.light",
    "background.dark",
  );
  const sideBarBg = mode === "blue" ? blueBg : sideBarBgLight;

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    if (isSidebarOpen) setIsSidebarOpen(false);
  };

  return (
    <>
      <NavBar />
      <Button
        display={{ base: "block", lg: "none" }}
        onClick={toggleSidebar}
        leftIcon={<HamburgerIcon />}
        m={4}
      >
        Menu
      </Button>
      <Grid
        templateAreas={{
          base: `"main"`,
          lg: `"aside main"`,
        }}
        templateColumns={{
          base: "1fr",
          lg: `${SIDEBAR_WIDTH} 1fr`,
        }}
        minH="100vh"
        position="relative"
        w="100%"
        minW="0"
      >
        <GridItem
          area={"aside"}
          display={{ base: isSidebarOpen ? "block" : "none", lg: "block" }}
          w={{ base: SIDEBAR_WIDTH, lg: SIDEBAR_WIDTH }}
          minW={SIDEBAR_WIDTH}
          maxW={SIDEBAR_WIDTH}
          position={{ base: "absolute", lg: "static" }}
          zIndex={20}
          top={0}
          left={0}
          h="100vh"
          bg={sideBarBg}
          boxShadow={{ base: "2xl", lg: "none" }}
          p={0} // Ne PAS mettre de padding ici (le padding est dans SideBar)
        >
          <SideBar onClose={closeSidebar} />
        </GridItem>
        <GridItem area={"main"}>
          <Box p={4}>
            <Outlet />
          </Box>
        </GridItem>
      </Grid>
    </>
  );
};

export default HomePage;
