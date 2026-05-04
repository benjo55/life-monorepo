import { Flex, Box, Spacer, Text } from "@chakra-ui/react";
import { ReactNode } from "react";

interface Props {
  label: string;
  children: ReactNode | ReactNode[];
}
const TextReadOnly = ({ label, children }: Props) => {
  return (
    <Flex>
      <Box>{label}</Box>
      <Spacer></Spacer>
      <Box>
        <Text style={{ fontWeight: 800 }}>{children}</Text>
      </Box>
    </Flex>
  );
};

export default TextReadOnly;
