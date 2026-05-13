import {
  Box,
  Input,
  List,
  ListItem,
  Spinner,
  useColorModeValue,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import APIClient from "../../../services/api-client";
import { ENDPOINTS, baseInsee } from "../../../services/constants";
import { CityJson } from "../interfaces";

interface CityInseeManagerProps {
  onSelectCity: (city: CityJson | null) => void;
  id?: string;
  disabled?: boolean;
  placeholder?: string;
  value?: CityJson | string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const token = "pgCCRlgwYfgBhJn8l8fMPPXdIqIa";
const inseeClient = new APIClient<CityJson>(
  ENDPOINTS.COMMUNES,
  baseInsee,
  token,
);

const CityInseeManager: React.FC<CityInseeManagerProps> = ({
  onSelectCity,
  id,
  disabled = false,
  placeholder = "Recherchez une commune",
  value,
  onChange,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [suggestions, setSuggestions] = useState<CityJson[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let displayedValue: string = "";

    if (value && typeof value === "object") {
      // Valeur déjà sous forme d'objet, on extrait directement le nom de la ville
      displayedValue = value.intitule || "";
    } else if (typeof value === "string" && value.trim() !== "") {
      // Vérifie si c'est un JSON valide avant de tenter de le parser
      if (value.startsWith("{") && value.endsWith("}")) {
        try {
          const parsed = JSON.parse(value);
          displayedValue = parsed.intitule || "";
        } catch (e) {
          console.error(
            "Erreur de parsing de birthCity :",
            e,
            "Valeur reçue :",
            value,
          );
          displayedValue = value; // Si échec, on utilise la chaîne brute
        }
      } else {
        displayedValue = value; // Si ce n'est pas un JSON, on l'utilise directement
      }
    }

    setSearchTerm(displayedValue); // Toujours une chaîne
  }, [value]);

  // Récupération des suggestions via API
  const fetchSuggestions = async (query: string) => {
    if (!query) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      const cities = await inseeClient.getCustom(
        { params: { filtreNom: query } },
        (data: unknown) =>
          (Array.isArray(data) ? data : []).map((item) => {
            const city = item as {
              code?: string;
              uri?: string;
              type?: string;
              dateCreation?: string;
              intituleSansArticle?: string;
              typeArticle?: string;
              intitule?: string;
            };
            return {
              code: city.code ?? "",
              uri: city.uri ?? "",
              type: city.type ?? "",
              dateCreation: city.dateCreation ?? "",
              intituleSansArticle: city.intituleSansArticle ?? "",
              typeArticle: city.typeArticle ?? "",
              intitule: city.intitule ?? "",
            };
          }),
      );
      setSuggestions(cities);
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
      console.log(
        "Ville de naissance effacée par l'utilisateur, remise à vide",
      );
      setSuggestions([]);
      onSelectCity(null);
      onChange?.({
        target: { id, value: "" },
      } as React.ChangeEvent<HTMLInputElement>);
      return;
    }

    fetchSuggestions(query);
    onChange?.(event);
  };

  const handleSelectCity = (city: CityJson | null) => {
    if (!city || !city.intitule) {
      setSearchTerm("");
      setSuggestions([]);
      onSelectCity(null);
      onChange?.({
        target: { id, value: "" },
      } as React.ChangeEvent<HTMLInputElement>);
      return;
    }

    setSearchTerm(city.intitule);
    setSuggestions([]);
    onSelectCity(city);
    onChange?.({
      target: { id, value: JSON.stringify(city) },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const borderColor = useColorModeValue("gray.200", "gray.600");
  const hoverBg = useColorModeValue("blue.100", "blue.600");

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
        mt={2}
        border="1px"
        borderColor={borderColor}
        borderRadius="md"
        visibility={suggestions.length > 0 ? "visible" : "hidden"}
      >
        {suggestions.map((city, index) => (
          <ListItem
            key={index}
            padding={2}
            _hover={{ backgroundColor: hoverBg, cursor: "pointer" }}
            onClick={() => handleSelectCity(city)}
          >
            {city.intitule}
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default CityInseeManager;
