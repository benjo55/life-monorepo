import { Box, Heading, Text } from "@chakra-ui/react";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import NavBar from "./NavBar";

const ErrorPage = () => {
  const error = useRouteError();

  return (
    <>
      <NavBar />
      <Box p={5}>
        <Heading>Erreur</Heading>
        <Text>
          {isRouteErrorResponse(error)
            ? "Cette page n'existe pas"
            : "Une erreur inattendue est survenue"}
          ;
        </Text>
      </Box>
    </>
  );
};

export default ErrorPage;
