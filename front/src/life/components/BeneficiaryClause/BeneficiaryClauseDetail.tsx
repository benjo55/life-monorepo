import {
  Box,
  GridItem,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  useColorModeValue,
} from "@chakra-ui/react";
import { Outlet } from "react-router-dom";
import { Users2, Info } from "lucide-react";
import BeneficiaryClauseAttributes from "./BeneficiaryClauseAttributes";
import BeneficiaryClausePersons from "./BeneficiaryClausePersons";

const BeneficiaryClauseDetail = () => {
  const bgBox = useColorModeValue("white", "gray.800");
  const borderBox = useColorModeValue("gray.200", "gray.700");
  const shadowBox = useColorModeValue("sm", "dark-lg");

  return (
    <>
      <BeneficiaryClauseAttributes />

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} mt={6}>
        {/* Bénéficiaires */}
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
              <HStack spacing={2}>
                <Icon as={Users2} boxSize={5} color="blue.400" />
                <span>Liste des bénéficiaires</span>
              </HStack>
            </Heading>
            <BeneficiaryClausePersons />
          </Box>
        </GridItem>

        {/* Détail bénéficiaire */}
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
              <HStack spacing={2}>
                <Icon as={Info} boxSize={5} color="blue.400" />
                <span>Détail du bénéficiaire</span>
              </HStack>
            </Heading>
            <Outlet />
          </Box>
        </GridItem>
      </SimpleGrid>
    </>
  );
};

export default BeneficiaryClauseDetail;
