import {
  Box,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  Text,
} from "@chakra-ui/react";

import { GoogleMap, Marker } from "@react-google-maps/api";
import React from "react";

const FullAddressDetails: React.FC<{ address: string }> = ({ address }) => {
  let parsedAddress;

  try {
    parsedAddress = typeof address === "string" ? JSON.parse(address) : address;
  } catch (error) {
    console.error("Adresse invalide :", error);
    return <Text color="red.500">Adresse mal formée</Text>;
  }

  const { properties, geometry } = parsedAddress || {};
  const coordinates = geometry?.coordinates || null;

  const mapContainerStyle = {
    width: "100%",
    height: "300px",
  };

  return (
    <Box>
      <Text fontWeight="bold">Détails de l'adresse :</Text>
      <Text>Label : {properties?.label || "Non spécifié"}</Text>
      <Text>Rue : {properties?.street || "Non spécifiée"}</Text>
      <Text>Ville : {properties?.city || "Non spécifiée"}</Text>
      <Text>Code Postal : {properties?.postcode || "Non spécifié"}</Text>

      {coordinates && (
        <Box mt={4}>
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={{ lat: coordinates[1], lng: coordinates[0] }}
            zoom={15}
          >
            <Marker position={{ lat: coordinates[1], lng: coordinates[0] }} />
          </GoogleMap>
        </Box>
      )}

      {!coordinates && (
        <Text mt={4} color="gray.500">
          Aucune coordonnée disponible pour afficher la carte.
        </Text>
      )}
    </Box>
  );
};

const FullAddressPopover: React.FC<{
  address: string | object;
  children: React.ReactNode;
}> = ({ address: taxAddress, children }) => {
  let parsedAddress;

  try {
    parsedAddress =
      typeof taxAddress === "string" ? JSON.parse(taxAddress) : taxAddress;
  } catch (error) {
    console.error("Adresse mal formée dans FullAddressPopover :", error);
    return (
      <Popover trigger="hover" placement="top">
        <PopoverTrigger>
          <Box as="span" textDecoration="underline" color="red.500">
            Adresse mal formée
          </Box>
        </PopoverTrigger>
        <PopoverContent>
          <PopoverBody>Erreur lors de l'analyse de l'adresse.</PopoverBody>
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Popover trigger="hover" placement="top">
      <PopoverTrigger>
        <Box
          as="span"
          textDecoration="underline"
          color="blue.500"
          _hover={{ cursor: "pointer", color: "blue.700" }}
        >
          {children}
        </Box>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverBody>
          <FullAddressDetails address={JSON.stringify(parsedAddress)} />
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
};

export default FullAddressPopover;
