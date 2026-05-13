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
import { GeoJSONFeature } from "../interfaces";

interface AddressManagerProps {
  onSelectAddress: (address: GeoJSONFeature | null) => void;
  id?: string;
  disabled?: boolean;
  placeholder?: string;
  value?: GeoJSONFeature | string; // Supporte directement les objets GeoJSON ou des chaînes
  displayProperty?: string; // Propriété spécifique à afficher, ex. "properties.label"
  nestedProperty?: string; // Propriété imbriquée à afficher, ex. "properties.city"
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const AddressManager: React.FC<AddressManagerProps> = ({
  onSelectAddress,
  id,
  disabled = false,
  placeholder = "Recherchez une adresse",
  value,
  displayProperty,
  nestedProperty,
  onChange,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [suggestions, setSuggestions] = useState<GeoJSONFeature[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Utilitaire pour extraire une propriété imbriquée
  const getNestedProperty = (obj: unknown, path: string): unknown => {
    return path.split(".").reduce<unknown>((acc, part) => {
      if (typeof acc === "object" && acc !== null) {
        return (acc as Record<string, unknown>)[part];
      }
      return undefined;
    }, obj);
  };

  // Mise à jour du champ d'entrée en fonction de la valeur
  useEffect(() => {
    let displayedValue: string = "";

    if (value && typeof value === "object") {
      displayedValue = value.properties?.label || "";
    } else if (typeof value === "string" && value.trim() !== "") {
      try {
        const parsed = JSON.parse(value);
        displayedValue = parsed.properties?.label || "";
      } catch (e) {
        console.error(
          "Erreur de parsing d'adresse (ignorable si champ vide):",
          e,
        );
        displayedValue = ""; // 🔥 Ne pas casser si le JSON est vide
      }
    }

    setSearchTerm(displayedValue); // Toujours passer une chaîne
  }, [value, displayProperty, nestedProperty]);

  // Récupération des suggestions via API
  const fetchSuggestions = async (query: string) => {
    if (!query) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.get(
        `https://api-adresse.data.gouv.fr/search/`,
        {
          params: { q: query },
        },
      );

      const features: GeoJSONFeature[] = response.data.features;
      setSuggestions(features);
    } catch (error) {
      console.error("Erreur lors de la récupération des suggestions :", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchTerm(query);

    if (query.trim() === "") {
      console.log("Adresse effacée par l'utilisateur, remise à vide");
      setSuggestions([]);
      onSelectAddress(null); // 🔥 Passe `null` pour la suppression

      if (onChange) {
        onChange({
          target: { id, value: "" }, // 🔥 Force le champ à ""
        } as React.ChangeEvent<HTMLInputElement>);
      }
      return;
    }

    fetchSuggestions(query);

    if (onChange) {
      onChange(event);
    }
  };

  const handleSelectAddress = (address: GeoJSONFeature | null) => {
    if (!address || !address.properties?.label) {
      console.log("Adresse supprimée, remise à vide");
      setSearchTerm("");
      setSuggestions([]);
      onSelectAddress(null); // 🔥 Passe `null` plutôt qu'un objet vide

      if (onChange) {
        onChange({
          target: { id, value: "" }, // 🔥 Remise à zéro correcte
        } as React.ChangeEvent<HTMLInputElement>);
      }
      return;
    }

    const displayedValue = nestedProperty
      ? getNestedProperty(address, nestedProperty)
      : address.properties?.[
          displayProperty as keyof typeof address.properties
        ];

    setSearchTerm(typeof displayedValue === "string" ? displayedValue : "");
    setSuggestions([]);
    onSelectAddress(address);

    if (onChange) {
      onChange({
        target: { id, value: JSON.stringify(address) },
      } as unknown as React.ChangeEvent<HTMLInputElement>);
    }
  };

  // Couleurs pour l'interface
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const hoverBg = useColorModeValue("blue.100", "blue.600");

  // Rendu du composant
  return (
    <Box w={["100%", "50%"]}>
      <Input
        id={id}
        disabled={disabled}
        placeholder={placeholder}
        value={searchTerm}
        onChange={handleInputChange}
      />
      {isLoading && <Spinner mt={2} />}
      <List
        spacing={2}
        border="1px"
        borderColor={borderColor}
        borderRadius="md"
        visibility={suggestions.length > 0 ? "visible" : "hidden"}
      >
        {suggestions.map((feature, index) => (
          <ListItem
            key={index}
            padding={2}
            _hover={{ backgroundColor: hoverBg, cursor: "pointer" }}
            onClick={() => handleSelectAddress(feature)}
          >
            {nestedProperty
              ? String(getNestedProperty(feature, nestedProperty) ?? "")
              : feature.properties?.[
                  displayProperty as keyof typeof feature.properties
                ] || feature.properties?.label}
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default AddressManager;
