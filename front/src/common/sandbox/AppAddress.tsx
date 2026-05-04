import React, { useState } from "react";
import { ChakraProvider, Box, Text } from "@chakra-ui/react";
import AddressManager from "../../life/components/Commons/Basic/AddressManager";
import { GeoJSONFeature } from "../../life/components/Commons/interfaces";

const App: React.FC = () => {
  const [selectedAddress, setSelectedAddress] = useState<
    string | GeoJSONFeature | null
  >(null);

  const handleSelectAddress = (address: string | GeoJSONFeature) => {
    setSelectedAddress(address); // Met à jour l'état avec le type correct
  };

  const renderSelectedAddress = () => {
    if (typeof selectedAddress === "string") {
      return <Text fontWeight="bold">{selectedAddress}</Text>;
    }

    if (selectedAddress && typeof selectedAddress === "object") {
      return (
        <Text fontWeight="bold">
          {selectedAddress.properties?.label || "Adresse GeoJSON non définie"}
        </Text>
      );
    }

    return null;
  };

  return (
    <ChakraProvider>
      <Box p={4}>
        <Text fontSize="xl" mb={4}>
          Recherche d'adresse
        </Text>
        <AddressManager onSelectAddress={handleSelectAddress} />
        {selectedAddress && (
          <Box
            mt={4}
            p={4}
            border="1px"
            borderColor="gray.200"
            borderRadius="md"
          >
            <Text>Adresse sélectionnée :</Text>
            {renderSelectedAddress()}
          </Box>
        )}
      </Box>
    </ChakraProvider>
  );
};

export default App;
