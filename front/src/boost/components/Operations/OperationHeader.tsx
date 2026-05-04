import { Box, HStack, Heading, Image } from "@chakra-ui/react";
import logo from "../../../assets/images/APICIL_EPARGNE.png";

const OperationHeader = () => {
  return (
    <>
      <HStack w={"100%"} spacing="30px" padding={"2"} alignItems={"center"}>
        <Box w="200px">
          <Image src={logo} />
        </Box>
        <Box>
          <Heading size={"lg"}>
            Simulateur de calcul de Boosts sur Collecte
          </Heading>
        </Box>
      </HStack>
    </>
  );
};

export default OperationHeader;
