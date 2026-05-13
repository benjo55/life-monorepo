import { Badge, Box, Flex, Text, useColorModeValue } from "@chakra-ui/react";

import { formatNumberFr, formatPercent } from "../../../../functions/functions";
import {
  OperationType,
  operationLabels,
} from "../../../../utils/operationLabels";

/* ========================================================= */

interface Props {
  operationType: OperationType;
  totalOperationAmount: number;
  blockExecutedAmount: number;
  blockInitialValue: number;
  executionBaseValue: number;
  headerBadgeLabel?: string;
}

/* ========================================================= */

const OperationSummaryHeader: React.FC<Props> = ({
  operationType,
  totalOperationAmount,
  blockExecutedAmount,
  blockInitialValue,
  executionBaseValue,
  headerBadgeLabel,
}) => {
  const bg = useColorModeValue("gray.50", "whiteAlpha.100");
  const border = useColorModeValue("gray.200", "gray.600");

  const labelColor = useColorModeValue("gray.500", "gray.400");
  const valueColor = useColorModeValue("gray.900", "white");

  const { label, sign } = operationLabels[operationType];

  /* ================= LABELS ================= */

  const totalLabel =
    sign === -1 ? "Désinvesti" : sign === +1 ? "Investi" : label;

  const blockLabel = "Périmètre";

  /* ================= CALCULS ================= */

  const safeBase = executionBaseValue > 0 ? executionBaseValue : 0;

  const blockWeight = safeBase > 0 ? blockInitialValue / safeBase : 0;
  const impactWeight = safeBase > 0 ? blockExecutedAmount / safeBase : 0;

  /* ================= RENDER ================= */

  return (
    <Box
      px={4}
      py={2}
      borderRadius="lg"
      bg={bg}
      borderWidth="1px"
      borderColor={border}
    >
      <Flex align="center" justify="space-between" gap={6} wrap="wrap">
        {/* 🔹 TOTAL */}
        <Box>
          <Text fontSize="xs" color={labelColor}>
            {totalLabel}
          </Text>
          <Text fontSize="md" fontWeight="700" color={valueColor}>
            {formatNumberFr(totalOperationAmount, { min: 2, max: 2 })} €
          </Text>
        </Box>

        {/* 🔹 EXECUTÉ */}
        <Box>
          <Text fontSize="xs" color={labelColor}>
            {blockLabel}
          </Text>
          <Text fontSize="md" fontWeight="600" color={valueColor}>
            {formatNumberFr(blockExecutedAmount, { min: 2, max: 2 })} €
          </Text>
        </Box>

        {/* 🔹 POIDS */}
        <Box>
          <Text fontSize="xs" color={labelColor}>
            Poids
          </Text>
          <Text fontSize="md" fontWeight="600">
            {formatPercent(blockWeight, { min: 2, max: 2 })}
          </Text>
        </Box>

        {/* 🔹 IMPACT */}
        <Box>
          <Text fontSize="xs" color={labelColor}>
            Impact
          </Text>
          <Text
            fontSize="md"
            fontWeight="600"
            color={
              impactWeight > 0
                ? "green.400"
                : impactWeight < 0
                  ? "red.400"
                  : valueColor
            }
          >
            {formatPercent(impactWeight, { min: 2, max: 2 })}
          </Text>
        </Box>

        {/* 🔹 BADGE */}
        {headerBadgeLabel && (
          <Badge
            colorScheme="blue"
            fontSize="xs"
            px={3}
            py={1}
            borderRadius="full"
          >
            {headerBadgeLabel}
          </Badge>
        )}
      </Flex>
    </Box>
  );
};

export default OperationSummaryHeader;
