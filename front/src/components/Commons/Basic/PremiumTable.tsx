import {
  Box,
  HStack,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { ReactNode } from "react";

export type PremiumTableColumn<T> = {
  key: string;
  header: string;
  align?: "left" | "center" | "right";
  width?: string;
  render: (row: T, rowIndex: number) => ReactNode;
};

type PremiumTableProps<T> = {
  title?: string;
  subtitle?: string;
  columns: PremiumTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T, index: number) => string | number;
  emptyLabel?: string;
  summary?: ReactNode;
};

const PremiumTable = <T,>({
  title,
  subtitle,
  columns,
  rows,
  getRowKey,
  emptyLabel = "Aucune donnée",
  summary,
}: PremiumTableProps<T>) => {
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const headerBg = useColorModeValue("blue.50", "blue.900");
  const headerText = useColorModeValue("blue.700", "blue.100");
  const rowHoverBg = useColorModeValue("blue.50", "gray.700");
  const zebraBg = useColorModeValue("white", "gray.800");
  const zebraAltBg = useColorModeValue("gray.50", "gray.750");

  return (
    <Box
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius="xl"
      overflow="hidden"
    >
      {(title || subtitle) && (
        <VStack
          align="stretch"
          spacing={1}
          px={4}
          py={3}
          bg={headerBg}
          borderBottomWidth="1px"
          borderBottomColor={borderColor}
        >
          {title && (
            <Text fontSize="xl" fontWeight="800" color={headerText}>
              {title}
            </Text>
          )}
          {subtitle && (
            <Text fontSize="sm" color={headerText} opacity={0.9}>
              {subtitle}
            </Text>
          )}
        </VStack>
      )}

      <TableContainer>
        <Table size="sm" variant="simple">
          <Thead bg={headerBg}>
            <Tr>
              {columns.map((column) => (
                <Th
                  key={column.key}
                  textAlign={column.align ?? "left"}
                  width={column.width}
                  color={headerText}
                  fontSize="xs"
                  letterSpacing="0.04em"
                  textTransform="uppercase"
                >
                  {column.header}
                </Th>
              ))}
            </Tr>
          </Thead>

          <Tbody>
            {rows.length === 0 && (
              <Tr>
                <Td colSpan={columns.length} py={8} textAlign="center">
                  <Text color="gray.500">{emptyLabel}</Text>
                </Td>
              </Tr>
            )}

            {rows.map((row, rowIndex) => (
              <Tr
                key={getRowKey(row, rowIndex)}
                bg={rowIndex % 2 === 0 ? zebraBg : zebraAltBg}
                _hover={{ bg: rowHoverBg }}
              >
                {columns.map((column) => (
                  <Td
                    key={`${column.key}-${String(getRowKey(row, rowIndex))}`}
                    textAlign={column.align ?? "left"}
                  >
                    {column.render(row, rowIndex)}
                  </Td>
                ))}
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>

      {summary && (
        <HStack
          px={4}
          py={3}
          justify="space-between"
          borderTopWidth="1px"
          borderTopColor={borderColor}
        >
          {summary}
        </HStack>
      )}
    </Box>
  );
};

export default PremiumTable;
