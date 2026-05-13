import { VStack, Text } from "@chakra-ui/react";
import {
  formatDateFr,
  formatNumberFr,
} from "../../../../../functions/functions";

interface Props {
  value: number;
  date?: string;
}

const ValueWithDateCell: React.FC<Props> = ({ value, date }) => {
  return (
    <VStack align="flex-start" spacing={0}>
      <Text fontWeight="semibold" textAlign="right">
        {formatNumberFr(value, { min: 2, max: 2 })} €
      </Text>

      {date && (
        <Text fontSize="xs" color="gray.500" textAlign="right">
          {formatDateFr(date)}
        </Text>
      )}
    </VStack>
  );
};

export default ValueWithDateCell;
