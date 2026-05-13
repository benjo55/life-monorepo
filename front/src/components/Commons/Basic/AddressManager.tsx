import {
  Box,
  Input,
  List,
  ListItem,
  Spinner,
  useColorModeValue,
} from "@chakra-ui/react";
import axios from "axios";
import React, { useEffect, useState } from "react";

interface AddressManagerProps {
  onSelectAddress: (address: string) => void;
  id?: string;
  disabled?: boolean;
  placeholder?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  fontWeight?: number;
}

const AddressManager: React.FC<AddressManagerProps> = ({
  onSelectAddress,
  id,
  disabled = false,
  placeholder = "Recherchez une adresse",
  value = "",
  onChange,
  fontWeight = 600,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>(value);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Couleurs adaptatives selon le mode (clair/sombre)
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const hoverBg = useColorModeValue("blue.100", "blue.600");
  // const textColor = useColorModeValue("gray.500", "gray.400"); // (pour un éventuel texte d'info)

  // Synchronise le champ de saisie si la prop `value` change de l'extérieur
  useEffect(() => {
    if (value !== searchTerm) {
      setSearchTerm(value || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Appel API pour récupérer les suggestions d'adresses
  const fetchSuggestions = async (query: string) => {
    if (!query) {
      // Si la requête est vide, on vide simplement les suggestions
      setSuggestions([]);
      return;
    }
    setIsLoading(true);
    try {
      const response = await axios.get(
        "https://api-adresse.data.gouv.fr/search/",
        {
          params: { q: query },
        },
      );
      // Extraction des étiquettes d'adresse à partir de la réponse GeoJSON
      const addresses: string[] = response.data.features.map(
        (feature: { properties: { label: string } }) =>
          feature.properties.label,
      );
      setSuggestions(addresses);
    } catch (error) {
      console.error("Erreur lors de la récupération des suggestions :", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Gestion de la saisie utilisateur dans le champ d'adresse
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchTerm(query);

    if (query.trim() === "") {
      // Champ vidé par l'utilisateur : on réinitialise tout
      setSuggestions([]);
      onSelectAddress(""); // Notifie qu'aucune adresse n'est sélectionnée
      if (onChange) {
        // Propage également le changement vers l'extérieur avec une valeur vide
        onChange({
          target: { id: id ?? "", value: "" },
        } as React.ChangeEvent<HTMLInputElement>);
      }
      return;
    }

    // Lance la recherche de suggestions pour la saisie actuelle
    fetchSuggestions(query);

    // Propage l'événement de changement au parent si nécessaire
    if (onChange) {
      onChange(event);
    }
  };

  // Sélection d'une adresse dans la liste des suggestions
  const handleSelectAddress = (address: string) => {
    setSearchTerm(address);
    setSuggestions([]); // Masque la liste après sélection
    onSelectAddress(address); // Notifie le parent de l'adresse sélectionnée
    if (onChange) {
      // Propage un événement de changement simulé avec l'adresse choisie
      onChange({
        target: { id: id ?? "", value: address },
      } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  return (
    <Box w={["100%", "50%"]}>
      <Input
        id={id}
        disabled={disabled}
        placeholder={placeholder}
        value={searchTerm}
        onChange={handleInputChange}
        fontWeight={fontWeight}
      />
      {isLoading && <Spinner mt={2} />}
      <List
        spacing={2}
        mt={2}
        border="1px"
        borderColor={borderColor}
        borderRadius="md"
        visibility={suggestions.length > 0 ? "visible" : "hidden"}
      >
        {suggestions.map((addr, index) => (
          <ListItem
            key={index}
            px={2}
            py={1}
            _hover={{ backgroundColor: hoverBg, cursor: "pointer" }}
            onClick={() => handleSelectAddress(addr)}
          >
            {addr}
          </ListItem>
        ))}
      </List>
      {/*
      // Optionnel : message si aucune suggestion n'est trouvée
      {!isLoading && searchTerm && suggestions.length === 0 && (
        <Text mt={2} color={textColor}>
          Aucun résultat trouvé.
        </Text>
      )}
      */}
    </Box>
  );
};

export default AddressManager;
