import {
  useColorModeValue,
  HStack,
  Text,
  Box,
  VStack,
  Collapse,
  IconButton,
  Alert,
  AlertIcon,
  AlertDescription,
} from "@chakra-ui/react";
import DOMPurify from "dompurify";
import { Link } from "react-router-dom";
import { ReactNode, useState } from "react";
import React from "react";
import { ChevronUpIcon, ChevronDownIcon } from "@chakra-ui/icons";

interface DefinitionItemProps {
  libelle: string | ReactNode;
  value: ReactNode;
  type?: string;
  link?: string;
  onBeforeNavigate?: () => void;
  description?: ReactNode;
  descriptionVariant?: "info" | "warning" | "error" | "success";
}

const DefinitionItem = ({
  libelle,
  value,
  type,
  link,
  onBeforeNavigate,
  description,
  descriptionVariant = "info",
}: DefinitionItemProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const isDark = useColorModeValue(false, true);
  const labelWidth = "15%";
  const valueWidth = "85%";

  const handleClick = () => {
    if (onBeforeNavigate) onBeforeNavigate();
  };

  return (
    <VStack align="stretch" spacing={1} py={1}>
      <HStack gap={2} alignItems="flex-start" width="100%" wrap="nowrap">
        {/* Libellé */}
        <Box width={labelWidth} minWidth={labelWidth} flexShrink={0}>
          {typeof libelle === "string" ? (
            <Text fontWeight="medium">{libelle}</Text>
          ) : (
            libelle
          )}
        </Box>
        {/* Valeur */}
        <Box width={valueWidth} minWidth={0}>
          {link ? (
            <Link
              to={link}
              onClick={handleClick}
              style={{
                fontWeight: 600,
                color: isDark ? "cyan.300" : "blue.600",
                textDecoration: "underline",
              }}
            >
              {String(value)}
            </Link>
          ) : React.isValidElement(value) ? (
            value
          ) : type === "richtext" || type === "react" ? (
            <Box
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(String(value)),
              }}
              style={{
                fontSize: "0.9rem",
                fontWeight: 500,
                color: isDark ? "white" : "black",
                padding: "4px 0",
                whiteSpace: "pre-line",
              }}
            />
          ) : (
            <Box
              style={{
                fontSize: "0.9rem",
                fontWeight: 500,
                color: isDark ? "white" : "black",
              }}
            >
              {String(value)}
            </Box>
          )}
        </Box>
      </HStack>

      {/* Description affichée en dessous */}
      {description && (
        <>
          <HStack spacing={1} alignItems="center" mt={1}>
            <Text fontSize="sm" color={isDark ? "gray.400" : "gray.600"}>
              Description
            </Text>
            <IconButton
              icon={isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
              size="xs"
              aria-label="Afficher/masquer description"
              onClick={() => setIsOpen((prev) => !prev)}
              variant="ghost"
            />
          </HStack>
          <Collapse in={isOpen} animateOpacity>
            <Alert
              status={descriptionVariant}
              mt={2}
              borderRadius="md"
              fontSize="sm"
              variant="subtle"
            >
              <AlertIcon />
              <AlertDescription as="div">
                {typeof description === "string" ? (
                  <Box
                    dangerouslySetInnerHTML={{
                      __html: DOMPurify.sanitize(description),
                    }}
                  />
                ) : (
                  description
                )}
              </AlertDescription>
            </Alert>
          </Collapse>
        </>
      )}
    </VStack>
  );
};

export default DefinitionItem;
