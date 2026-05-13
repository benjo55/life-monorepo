import { Button, VStack, Text, useColorModeValue } from "@chakra-ui/react";
import { QueryKey, useQueryClient } from "@tanstack/react-query";

type CacheDebuggerProps = {
  label: string;
  cacheKey: QueryKey;
};

const CacheDebugger = ({ label, cacheKey }: CacheDebuggerProps) => {
  const queryClient = useQueryClient();

  const key = Array.isArray(cacheKey) ? cacheKey : [cacheKey];

  const get = () => queryClient.getQueryData(key);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: key });
  const remove = () => queryClient.removeQueries({ queryKey: key });

  const bg = useColorModeValue("gray.100", "gray.700");
  const border = useColorModeValue("gray.300", "gray.600");

  return (
    <VStack
      align="start"
      spacing={3}
      p={4}
      mt={6}
      bg={bg}
      borderRadius="md"
      borderWidth="1px"
      borderColor={border}
      fontSize="sm"
    >
      <Text fontWeight="bold" fontSize="md">
        🧠 Debug cache <strong>{label}</strong>
      </Text>

      <Button size="sm" colorScheme="teal" onClick={() => console.log(get())}>
        Voir les données dans la console
      </Button>

      <Button size="sm" colorScheme="orange" onClick={invalidate}>
        Invalider le cache
      </Button>

      <Button size="sm" colorScheme="red" onClick={remove}>
        Supprimer le cache
      </Button>
    </VStack>
  );
};

export default CacheDebugger;
