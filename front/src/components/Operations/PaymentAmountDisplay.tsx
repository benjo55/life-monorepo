import { Box, useColorModeValue } from "@chakra-ui/react";

export const PaymentAmountDisplay: React.FC<{
  amount: number;
  currency: string;
}> = ({ amount, currency }) => {
  const bg = useColorModeValue("gray.50", "gray.700");

  return (
    <Box
      borderWidth="1px"
      borderRadius="md"
      px={3}
      py={1}
      bg={bg}
      fontWeight="bold"
      textAlign="right"
      w="150px"
    >
      {amount.toLocaleString("fr-FR", {
        style: "currency",
        currency,
      })}
    </Box>
  );
};
