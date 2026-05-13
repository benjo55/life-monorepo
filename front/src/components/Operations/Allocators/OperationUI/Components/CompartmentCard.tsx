import {
  Box,
  Flex,
  Text,
  Badge,
  Divider,
  Collapse,
  useColorModeValue,
} from "@chakra-ui/react";
import { ChevronDownIcon } from "@chakra-ui/icons";
import { ReactNode } from "react";
import { formatNumberFr } from "../../../../../functions/functions";

interface Props {
  compartmentName: string;
  totalValue: number;
  totalContractValue: number;
  supportsCount: number;
  isSelected?: boolean;
  isExpanded?: boolean;
  isDisabled?: boolean; // 🔥 NEW
  onToggle?: () => void;
  children?: ReactNode;
}

const CompartmentCard: React.FC<Props> = ({
  compartmentName,
  totalValue,
  totalContractValue,
  supportsCount,
  isSelected = false,
  isExpanded = true,
  isDisabled = false,
  onToggle,
  children,
}) => {
  const percentage =
    totalContractValue > 0 ? (totalValue / totalContractValue) * 100 : 0;

  const bg = useColorModeValue("white", "gray.800");
  const border = useColorModeValue("gray.200", "gray.700");
  const selectedBg = useColorModeValue("blue.600", "blue.500");
  const disabledBg = useColorModeValue("gray.100", "gray.700");
  const disabledBorder = useColorModeValue("gray.200", "gray.600");
  const titleColorNormal = useColorModeValue("gray.800", "white");
  const subtleColorNormal = useColorModeValue("gray.500", "gray.400");
  const mutedColor = useColorModeValue("gray.400", "gray.500");

  /* ===============================
     🔥 STYLE SELON ETAT
  =============================== */

  const cardBg = isDisabled ? disabledBg : isSelected ? selectedBg : bg;
  const cardBorder = isDisabled
    ? disabledBorder
    : isSelected
      ? selectedBg
      : border;
  const titleColor = isDisabled
    ? mutedColor
    : isSelected
      ? "white"
      : titleColorNormal;
  const subtleColor = isDisabled
    ? mutedColor
    : isSelected
      ? "whiteAlpha.800"
      : subtleColorNormal;

  return (
    <Box
      bg={cardBg}
      borderRadius="xl"
      border="1px solid"
      borderColor={cardBorder}
      px={4}
      py={3}
      mb={4}
      boxShadow="sm"
      opacity={isDisabled ? 0.6 : 1}
      pointerEvents={isDisabled ? "none" : "auto"} // 🔥 désactive interaction
    >
      {/* HEADER */}
      <Flex
        align="center"
        justify="space-between"
        cursor={isDisabled ? "default" : "pointer"}
        onClick={isDisabled ? undefined : onToggle}
      >
        <Box>
          <Text fontSize="sm" fontWeight="600" color={titleColor}>
            {compartmentName}
          </Text>

          <Flex align="baseline" gap={2}>
            <Text
              fontSize="lg"
              fontWeight="700"
              color={titleColor}
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatNumberFr(totalValue, { min: 2, max: 2 })} €
            </Text>

            <Text fontSize="xs" color={subtleColor}>
              {percentage.toFixed(2)} %
            </Text>
          </Flex>
        </Box>

        <Flex align="center" gap={2}>
          <Badge fontSize="xs" px={2} py={1}>
            {supportsCount === 0
              ? "aucun support investi"
              : supportsCount === 1
                ? "1 support investi"
                : `${supportsCount} supports investis`}
          </Badge>

          <ChevronDownIcon
            transition="transform 0.2s ease"
            transform={isExpanded ? "rotate(180deg)" : "rotate(0deg)"}
          />
        </Flex>
      </Flex>

      {/* PROGRESS */}
      <Box mt={2} h="4px" borderRadius="full" bg="gray.200">
        <Box h="100%" w={`${percentage}%`} borderRadius="full" bg="blue.400" />
      </Box>

      {/* CONTENT */}
      <Collapse in={isExpanded} animateOpacity>
        {children && (
          <>
            <Divider my={3} />

            {/* 🔥 MESSAGE UX */}
            {isDisabled ? (
              <Text fontSize="xs" color="gray.500">
                Aucun support disponible dans ce compartiment
              </Text>
            ) : (
              children
            )}
          </>
        )}
      </Collapse>
    </Box>
  );
};

export default CompartmentCard;
