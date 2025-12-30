import { Container } from "@chakra-ui/react";
import { ReactNode } from "react";

interface Props {
  children: ReactNode | ReactNode[];
}

const CustomContainer = ({ children }: Props) => {
  return (
    <Container
      maxWidth={"99%"}
      border={"0.3mm solid"}
      bg={"Grey.100"}
      borderRadius={"lg"}
      m={2}
      p={2}
      ml={0}
      mr={0}
    >
      {children}
    </Container>
  );
};

export default CustomContainer;
