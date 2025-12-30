import {
  Box,
  GridItem,
  Heading,
  SimpleGrid,
  useColorModeValue,
} from "@chakra-ui/react";
import { Outlet, useLocation } from "react-router-dom";
import PersonAttributes from "./PersonAttributes";
import PersonBeneficiaryClauses from "./PersonBeneficiaryClauses";
import PersonContracts from "./PersonContracts";

const PersonDetail = () => {
  const location = useLocation();

  // 🎨 Couleurs adaptatives selon le thème
  const bgBox = useColorModeValue("card.light", "card.dark");
  const borderBox = useColorModeValue("gray.200", "gray.700");
  const shadowBox = useColorModeValue("xl", "dark-lg");

  // Détection du contexte d'affichage : contrat ou clause ?
  const isContractRoute = /\d+\/\d+\/\d+$/.test(location.pathname);
  const isClauseRoute = location.pathname.includes("/beneficiaryClauses/");

  return (
    <>
      <PersonAttributes />

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} mt={6}>
        {/* Bloc gauche : contrats */}
        <GridItem>
          <Box
            p={4}
            bg={bgBox}
            borderColor={borderBox}
            borderWidth="1px"
            borderRadius="2xl"
            boxShadow={shadowBox}
          >
            <Heading as="h3" size="md" mb={4}>
              📜 Liste des contrats
            </Heading>
            <PersonContracts />
          </Box>
        </GridItem>

        {/* Bloc droit : détail du contrat (si route contract) */}
        {isContractRoute && (
          <GridItem>
            <Box
              p={4}
              bg={bgBox}
              borderColor={borderBox}
              borderWidth="1px"
              borderRadius="2xl"
              boxShadow={shadowBox}
            >
              <Heading as="h3" size="md" mb={4}>
                📄 Détail du contrat
              </Heading>
              <Outlet />
            </Box>
          </GridItem>
        )}
      </SimpleGrid>

      {/* En-dessous : clause bénéficiaire */}
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} mt={6}>
        <GridItem>
          <Box
            p={4}
            bg={bgBox}
            borderColor={borderBox}
            borderWidth="1px"
            borderRadius="2xl"
            boxShadow={shadowBox}
          >
            <Heading as="h3" size="md" mb={4}>
              🤝 Clauses bénéficiaires
            </Heading>
            <PersonBeneficiaryClauses />
            {/* Détail clause (si route clause) */}
          </Box>
        </GridItem>
        {isClauseRoute && (
          <GridItem>
            <Box
              p={4}
              bg={bgBox}
              borderColor={borderBox}
              borderWidth="1px"
              borderRadius="2xl"
              boxShadow={shadowBox}
            >
              <Heading as="h3" size="md" mb={4}>
                📄 Détail de la clause bénéficiaire
              </Heading>
              <Outlet />
            </Box>
          </GridItem>
        )}
      </SimpleGrid>
    </>
  );
};

export default PersonDetail;
