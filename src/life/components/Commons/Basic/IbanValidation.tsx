import React, { useState } from "react";
import { Box, Button, Input, Text, VStack } from "@chakra-ui/react";

// Fonction pour vérifier la conformité de l'IBAN
const isValidIbanFormat = (iban: string): boolean => {
  const ibanRegex = /^[A-Z]{2}\d{2}[A-Z0-9]{1,30}$/;
  return ibanRegex.test(iban);
};

// Fonction pour vérifier la cohérence de l'IBAN
const isValidIbanChecksum = (iban: string): boolean => {
  const rearrangedIban = iban.slice(4) + iban.slice(0, 4);
  const convertedIban = rearrangedIban.replace(/[A-Z]/g, (char) =>
    (char.charCodeAt(0) - 55).toString()
  );
  const checksum = BigInt(convertedIban) % 97n;
  return checksum === 1n;
};

// Fonction principale pour valider l'IBAN
const validateIban = (iban: string): boolean => {
  if (!isValidIbanFormat(iban)) {
    return false;
  }
  return isValidIbanChecksum(iban);
};

const IbanValidator: React.FC = () => {
  const [iban, setIban] = useState("");
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const handleValidation = () => {
    setIsValid(validateIban(iban));
  };

  return (
    <Box
      p={5}
      maxW="400px"
      mx="auto"
      mt={10}
      borderWidth={1}
      borderRadius="md"
      shadow="md"
    >
      <VStack spacing={4}>
        <Text fontSize="xl" fontWeight="bold">
          Validation d'IBAN
        </Text>
        <Input
          placeholder="Entrez l'IBAN"
          value={iban}
          onChange={(e) => setIban(e.target.value.trim())}
          size="lg"
        />
        <Button colorScheme="blue" onClick={handleValidation} width="full">
          Valider
        </Button>
        {isValid !== null && (
          <Text fontSize="lg" color={isValid ? "green.500" : "red.500"}>
            {isValid ? "IBAN valide" : "IBAN invalide"}
          </Text>
        )}
      </VStack>
    </Box>
  );
};

export default IbanValidator;
