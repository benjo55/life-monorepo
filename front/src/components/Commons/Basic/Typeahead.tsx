import { Box, HStack, Input, List, ListItem, Spinner } from "@chakra-ui/react";
import axios from "axios";
import { debounce } from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import { FetchResponse } from "../../../services/api-client";

interface TypeaheadProps<T> {
  placeholder?: string;
  apiEndpoint: string;
  disabled?: boolean;
  onSelectTypeahead: (item: T | undefined) => void;
  renderTypeahead: (item: T) => React.ReactNode;
  selectedItem: string;
}

const Typeahead = <T,>({
  placeholder,
  apiEndpoint,
  disabled,
  onSelectTypeahead,
  renderTypeahead,
  selectedItem,
}: TypeaheadProps<T>) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchResults = useCallback(
    debounce(async (searchQuery: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await axios.get<FetchResponse<T>>(
          `${apiEndpoint}?Search=${searchQuery}`,
        );
        setResults(data.items);
      } catch {
        setError("Erreur de chargement des résultats.");
      } finally {
        setIsLoading(false);
      }
    }, 300),
    [apiEndpoint],
  );

  useEffect(() => {
    if (query.length > 2) {
      fetchResults(query);
    } else {
      setResults([]);
    }
  }, [query, fetchResults]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleSelect = (item: T) => {
    onSelectTypeahead(item);
    setQuery("");
    setResults([]);
  };

  return (
    <Box w="100%">
      <HStack>
        <Input
          value={query || selectedItem}
          disabled={disabled}
          onChange={handleInputChange}
          placeholder={placeholder}
        />
      </HStack>

      {isLoading && (
        <Box
          mt={3}
          p={3}
          borderWidth="1px"
          borderRadius="lg"
          bg="primary.50"
          borderColor="primary.200"
          textAlign="center"
          boxShadow="sm"
        >
          <HStack spacing={3} justify="center">
            <Spinner
              thickness="3px"
              speed="0.65s"
              emptyColor="gray.200"
              color="primary.500"
              size="md"
            />
            <Box>
              <Box fontWeight="bold" color="primary.600">
                Recherche en cours...
              </Box>
              <Box fontSize="sm" color="gray.500">
                Merci de patienter, cela peut prendre un peu de temps.
              </Box>
            </Box>
          </HStack>
        </Box>
      )}

      {error && <Box color="red.500">{error}</Box>}
      {!isLoading && results.length === 0 && query.length > 2 && (
        <Box color="gray.500">Aucun résultat trouvé.</Box>
      )}
      <List role="listbox">
        {results.map((item, index) => (
          <ListItem
            key={index}
            onClick={() => handleSelect(item)}
            _hover={{ backgroundColor: "blue.50", cursor: "pointer" }}
            role="option"
          >
            {renderTypeahead(item)}
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default Typeahead;
