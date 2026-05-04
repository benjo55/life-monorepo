import { Box, Text, useColorModeValue } from "@chakra-ui/react";
import { formatNumberFr } from "../../../../../functions/functions";

interface Props {
  amount: number;
}

const OperationTotalAllocation: React.FC<Props> = ({ amount }) => {
  const bg = useColorModeValue("blue.500", "blue.400");

  return (
    <Box
      mt={2}
      px={4}
      py={2}
      bg={bg}
      borderRadius="md"
      display="inline-flex"
      alignItems="center"
      fontWeight="bold"
      boxShadow="sm"
      color="white" // 🔥 FIX ICI (hérite sur tout le contenu)
    >
      <Text fontSize="md" mr={2} color={"whiteAlpha.900"}>
        Total allocation :
      </Text>
      <Text fontSize="md" color={"whiteAlpha.900"}>
        {formatNumberFr(amount, { min: 2, max: 2, currency: true })}
      </Text>
    </Box>
  );
};

export default OperationTotalAllocation;
