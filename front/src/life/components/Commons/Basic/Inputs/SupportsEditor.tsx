import {
  Box,
  Button,
  HStack,
  NumberInput,
  NumberInputField,
  Select,
  Stack,
  Text,
} from "@chakra-ui/react";
import React, { useState } from "react";
import FinancialSupport from "../../../../entities/FinancialSupport";
import FinancialSupportAllocation from "../../../../entities/FinancialSupportAllocation";

interface SupportsEditorProps {
  value: FinancialSupportAllocation[];
  onChange: (supports: FinancialSupportAllocation[]) => void;
  supportsList: FinancialSupport[];
}

const SupportsEditor: React.FC<SupportsEditorProps> = ({
  value,
  onChange,
  supportsList,
}) => {
  const [supportId, setSupportId] = useState<number>(0);
  const [allocation, setAllocation] = useState<number>(0);

  const handleAdd = () => {
    if (supportId && allocation) {
      onChange([
        ...value,
        { id: Date.now(), supportId, allocationPercentage: allocation },
      ]);
      setSupportId(0);
      setAllocation(0);
    }
  };

  const handleRemove = (id: number) => {
    onChange(value.filter((v) => v.id !== id));
  };

  return (
    <Box>
      <HStack mb={2}>
        <Select
          placeholder="Support"
          value={supportId}
          onChange={(e) => setSupportId(Number(e.target.value))}
        >
          {supportsList.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </Select>
        <NumberInput
          value={allocation}
          onChange={(_, n) => setAllocation(Number(n))}
          min={0}
          max={100}
        >
          <NumberInputField placeholder="%" />
        </NumberInput>
        <Button size="sm" onClick={handleAdd}>
          Ajouter
        </Button>
      </HStack>
      <Stack>
        {value.map((support) => (
          <HStack key={support.id}>
            <Text flex="1">
              {supportsList.find((s) => s.id === support.supportId)?.label ||
                support.supportId}
            </Text>
            <Text>{support.allocationPercentage}%</Text>
            <Button
              size="xs"
              colorScheme="red"
              onClick={() => handleRemove(support.id)}
            >
              Supprimer
            </Button>
          </HStack>
        ))}
      </Stack>
    </Box>
  );
};

export default SupportsEditor;
