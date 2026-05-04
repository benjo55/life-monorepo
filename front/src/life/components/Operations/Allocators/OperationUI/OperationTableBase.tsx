import { DeleteIcon } from "@chakra-ui/icons";
import {
  Badge,
  Box,
  Collapse,
  Fade,
  HStack,
  IconButton,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  useColorModeValue,
} from "@chakra-ui/react";

import {
  formatNumberFr,
  formatPercent,
  formatShares,
} from "../../../../functions/functions";

import {
  OperationType,
  getAllocationLabel,
} from "../../../../utils/operationLabels";
import { OperationMode } from "../OperationCore/operation.enums";
import CurrencyInput from "./Components/CurrencyInput";
import ValueWithDateCell from "./Components/ValueWithDateCell";
import OperationSummaryHeader from "./OperationSummaryHeader";

/* =========================================================
   TYPES
========================================================= */

export interface OperationRow {
  meta: {
    compartmentId: number;
    supportId: number;
  };
  isin: string;
  label: string;
  vl?: number;
  vlDate?: string;
  pru?: number;
  performance?: number;
  initialShares: number;
  initialAmount: number;
  operationAmount: number;
  simulatedShares: number;
  simulatedAmount: number;
  isNew?: boolean;
}

/* =========================================================
   PROPS
========================================================= */

interface Props {
  rows: OperationRow[];
  totalOperationAmount: number;
  blockExecutedAmount: number;
  executionBaseValue: number;
  operationMode: OperationMode;
  operationType: OperationType;
  onManualChange?: (row: OperationRow, value: number) => void;
  onDelete?: (row: OperationRow) => void;
  onExtraAction?: (row: OperationRow) => React.ReactNode; // ✅ OK
  headerBadgeLabel?: string;
  variant?: "source" | "target";
}

/* =========================================================
   COMPONENT
========================================================= */

const OperationTableBase: React.FC<Props> = ({
  rows,
  totalOperationAmount,
  executionBaseValue,
  operationMode,
  operationType,
  onManualChange,
  onDelete,
  onExtraAction,
  headerBadgeLabel,
  variant = "default",
}) => {
  if (!rows.length) return null;

  const label = getAllocationLabel(operationType);

  /* ================= COLORS ================= */

  const rowHover = useColorModeValue("gray.50", "whiteAlpha.50");
  const inputBg = useColorModeValue("gray.100", "white");
  const totalBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const headerBorder = useColorModeValue("gray.100", "gray.600");
  const totalBorder = useColorModeValue("gray.200", "gray.600");

  const labelColor = useColorModeValue("gray.800", "gray.100");
  const simulatedColor = useColorModeValue("gray.900", "white");
  const operationColor = useColorModeValue("blue.600", "blue.300");

  const bgSource = useColorModeValue("red.50", "red.900");
  const bgTarget = useColorModeValue("green.50", "green.900");
  const bgDefault = useColorModeValue("white", "gray.800");

  const borderSource = useColorModeValue("red.200", "red.700");
  const borderTarget = useColorModeValue("green.200", "green.700");
  const borderDefault = useColorModeValue("gray.200", "gray.700");

  const bgTable =
    variant === "source"
      ? bgSource
      : variant === "target"
        ? bgTarget
        : bgDefault;

  const borderColor =
    variant === "source"
      ? borderSource
      : variant === "target"
        ? borderTarget
        : borderDefault;

  /* ================= TOTALS ================= */

  const totalBefore = rows.reduce((sum, r) => sum + r.initialAmount, 0);

  const totalOperation = rows.reduce(
    (sum, r) => sum + (r.operationAmount || 0),
    0,
  );

  const totalAfter = rows.reduce((sum, r) => sum + r.simulatedAmount, 0);

  const hasActions = !!onDelete || !!onExtraAction; // ✅ NEW

  /* ================= RENDER ================= */

  return (
    <Collapse in animateOpacity>
      <Fade in>
        <Box
          bg={bgTable}
          border="1px solid"
          borderColor={borderColor}
          borderRadius="md"
          p={1}
        >
          <OperationSummaryHeader
            operationType={operationType}
            totalOperationAmount={totalOperationAmount}
            blockExecutedAmount={totalOperation}
            blockInitialValue={totalBefore}
            executionBaseValue={executionBaseValue}
            headerBadgeLabel={headerBadgeLabel}
          />

          <Table size="sm" variant="simple">
            <Thead>
              <Tr borderBottom="1px solid" borderColor={headerBorder}>
                <Th>ISIN</Th>
                <Th>Libellé</Th>
                <Th>VL (€)</Th>
                <Th>PRU (€)</Th>
                <Th>Perf.</Th>
                <Th isNumeric>Parts détenues</Th>
                <Th isNumeric>Montant détenu</Th>
                <Th isNumeric>€ {label}</Th>
                <Th isNumeric>Parts simulées</Th>
                <Th isNumeric>Montant simulé</Th>
                {hasActions && <Th />}
              </Tr>
            </Thead>

            <Tbody>
              {rows.map((r) => (
                <Tr
                  key={`${r.meta.compartmentId}-${r.meta.supportId}`}
                  _hover={{ bg: rowHover }}
                  transition="background 0.2s ease"
                >
                  <Td fontWeight="500">{r.isin}</Td>
                  <Td fontWeight="600" color={labelColor}>
                    {r.label}
                  </Td>
                  <Td textAlign="right">
                    {r.vl != null ? (
                      <ValueWithDateCell value={r.vl} date={r.vlDate} />
                    ) : (
                      "–"
                    )}
                  </Td>
                  <Td isNumeric textAlign="right">
                    {r.pru != null
                      ? `${formatNumberFr(r.pru, { min: 2, max: 2, currency: true })}`
                      : "–"}
                  </Td>
                  <Td>
                    {r.performance != null
                      ? formatPercent(r.performance, { min: 2, max: 2 })
                      : "–"}
                  </Td>
                  <Td isNumeric textAlign="right">
                    {formatShares(r.initialShares)}
                  </Td>
                  <Td isNumeric textAlign="right">
                    {formatNumberFr(r.initialAmount, {
                      min: 2,
                      max: 2,
                      currency: true,
                    })}
                  </Td>
                  <Td isNumeric>
                    {operationMode === OperationMode.MANUAL ? (
                      <HStack justify="flex-end">
                        {r.operationAmount > 0 && (
                          <Badge colorScheme="red" variant="solid">
                            Saisi
                          </Badge>
                        )}
                        <CurrencyInput
                          size="sm"
                          value={
                            r.operationAmount === 0
                              ? undefined
                              : r.operationAmount
                          }
                          onChangeValue={(value) => onManualChange?.(r, value)}
                          textAlign="right"
                          fontWeight="bold"
                          color="red.500"
                          bg={inputBg}
                          _hover={{ bg: inputBg }}
                          _focus={{
                            borderColor: "blue.500",
                            boxShadow: "0 0 0 1px #3182ce",
                            bg: inputBg,
                          }}
                        />
                      </HStack>
                    ) : (
                      <Box fontWeight="600" color={operationColor}>
                        {formatNumberFr(r.operationAmount, {
                          min: 2,
                          max: 2,
                          currency: true,
                        })}
                      </Box>
                    )}
                  </Td>
                  <Td isNumeric textAlign="right">
                    {formatShares(r.simulatedShares)}
                  </Td>
                  <Td
                    isNumeric
                    fontWeight="700"
                    color={simulatedColor}
                    textAlign="right"
                  >
                    {formatNumberFr(r.simulatedAmount, {
                      min: 2,
                      max: 2,
                      currency: true,
                    })}
                  </Td>

                  {hasActions && (
                    <Td textAlign="right">
                      <HStack justify="flex-end" spacing={1}>
                        {onExtraAction && onExtraAction(r)}

                        {r.isNew && onDelete && (
                          <IconButton
                            aria-label="Supprimer"
                            icon={<DeleteIcon />}
                            size="sm"
                            variant="ghost"
                            colorScheme="red"
                            onClick={() => onDelete(r)}
                          />
                        )}
                      </HStack>
                    </Td>
                  )}
                </Tr>
              ))}

              <Tr borderTop="2px solid" borderColor={totalBorder} bg={totalBg}>
                <Td colSpan={6} fontWeight="700">
                  TOTAL
                </Td>
                <Td isNumeric fontWeight="700" textAlign="right">
                  {formatNumberFr(totalBefore, {
                    min: 2,
                    max: 2,
                    currency: true,
                  })}
                </Td>
                <Td
                  isNumeric
                  fontWeight="700"
                  color={operationColor}
                  textAlign="right"
                >
                  {formatNumberFr(totalOperation, {
                    min: 2,
                    max: 2,
                    currency: true,
                  })}
                </Td>
                <Td></Td>
                <Td isNumeric fontWeight="700" textAlign="right">
                  {formatNumberFr(totalAfter, {
                    min: 2,
                    max: 2,
                    currency: true,
                  })}
                </Td>
                {hasActions && <Td />}
              </Tr>
            </Tbody>
          </Table>
        </Box>
      </Fade>
    </Collapse>
  );
};

export default OperationTableBase;
