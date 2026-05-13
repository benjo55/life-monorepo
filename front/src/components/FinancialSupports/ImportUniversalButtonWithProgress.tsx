import {
  Button,
  VStack,
  Text,
  useToast,
  useColorModeValue,
} from "@chakra-ui/react";
import { useState } from "react";

type ImportError = {
  message?: string;
  response?: { data?: unknown };
};

type ImportProvider = {
  hook: {
    refetch: () => Promise<{ data: unknown; error: ImportError | null }>;
  };
  label: string;
  key: string;
};

type ProviderResponse = {
  dto?: unknown;
  [key: string]: unknown;
};

const getErrorText = (error: unknown): string => {
  if (typeof error !== "object" || error === null) {
    return "";
  }
  const withMessage = error as {
    message?: string;
    response?: { data?: unknown };
  };
  const responseData = withMessage.response?.data;
  return String(responseData ?? withMessage.message ?? "");
};

interface ImportUniversalButtonWithProgressProps {
  isin: string;
  importProviders: ImportProvider[];
  onSuccess?: (dto: unknown) => void;
  disabled?: boolean;
}

export const ImportUniversalButtonWithProgress: React.FC<
  ImportUniversalButtonWithProgressProps
> = ({ isin, importProviders, onSuccess, disabled = false }) => {
  const toast = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);

  // Couleurs adaptatives pour le mode sombre/clair
  const bgColor = useColorModeValue("gray.50", "gray.700");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const textColor = useColorModeValue("gray.800", "gray.100");

  const handleImport = async () => {
    if (!isin) {
      toast({
        title: "ISIN manquant",
        description: "Veuillez renseigner un ISIN pour importer.",
        status: "warning",
      });
      return;
    }
    setIsLoading(true);
    setMessages([]);
    let imported = false;
    let lastError = "";

    for (const { hook, label, key } of importProviders) {
      setMessages((msgs) => [...msgs, `⏳ Recherche via ${label}...`]);
      try {
        const { data, error } = await hook.refetch();
        if (error) {
          // Gestion explicite Payment Required
          const errText = getErrorText(error);
          setMessages((msgs) => [
            ...msgs,
            errText.includes("Payment Required") || errText.includes("402")
              ? `❌ ${label} : EOD : quota dépassé ou accès payant requis.`
              : `❌ ${label} : ${errText}`,
          ]);
          lastError = errText;
          continue;
        }
        const res = data as ProviderResponse;
        if (res?.dto) {
          setMessages((msgs) => [...msgs, `✅ Import réussi via ${label} !`]);
          toast({
            title: `✅ Données importées via ${label}`,
            description: res[key]
              ? `${key.charAt(0).toUpperCase() + key.slice(1)} : ${res[key]}`
              : undefined,
            status: "success",
          });
          imported = true;
          onSuccess?.(res.dto); // Callback parent si besoin
          break;
        } else {
          setMessages((msgs) => [
            ...msgs,
            `ℹ️ ${label} : aucune donnée trouvée`,
          ]);
        }
      } catch (err: unknown) {
        const errText = getErrorText(err);
        setMessages((msgs) => [
          ...msgs,
          errText.includes("Payment Required") || errText.includes("402")
            ? `❌ ${label} : EOD : quota dépassé ou accès payant requis.`
            : `❌ ${label} : ${errText}`,
        ]);
        lastError = errText;
      }
    }
    setIsLoading(false);

    if (!imported) {
      setMessages((msgs) => [
        ...msgs,
        `❌ Aucune donnée trouvée. Dernière erreur : ${lastError}`,
      ]);
      toast({
        title: "Aucune donnée trouvée",
        description:
          lastError || "Impossible d'importer depuis les trois providers.",
        status: "error",
      });
    }
  };

  return (
    <VStack align="start" spacing={2} mt={2}>
      <Button
        colorScheme="red"
        onClick={handleImport}
        isLoading={isLoading}
        disabled={isLoading || disabled}
        loadingText="Import en cours..."
        w="100%"
      >
        Import universel (TwelveData → EOD → Yahoo)
      </Button>
      {messages.length > 0 && (
        <VStack
          align="start"
          bg={bgColor}
          borderRadius="md"
          p={3}
          w="100%"
          spacing={1}
          border={`1px solid ${borderColor}`}
          fontFamily="monospace"
          fontSize="sm"
          color={textColor}
        >
          {messages.map((msg, idx) => (
            <Text key={idx}>{msg}</Text>
          ))}
        </VStack>
      )}
    </VStack>
  );
};
