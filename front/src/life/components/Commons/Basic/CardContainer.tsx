import { Box } from "@chakra-ui/react";
import { ReactNode } from "react";

interface Props {
  children: ReactNode;
  onClick?: () => void; // Ajout de la gestion des clics
}

const CardContainer = ({ children, onClick }: Props) => {
  return (
    <Box
      onClick={onClick} // Ajout de l'événement onClick
      cursor={onClick ? "pointer" : "default"} // Curseur pointer si onClick est défini
      _hover={
        onClick
          ? { transform: "scale(1.05)", transition: "transform .15s ease-in" }
          : {}
      }
      width="100%"
      alignItems={"center"}
      overflow={"hidden"}
    >
      {children}
    </Box>
  );
};

export default CardContainer;
