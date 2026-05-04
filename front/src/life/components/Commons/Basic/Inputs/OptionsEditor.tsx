import { Box, Button, HStack, Select, Switch, Text } from "@chakra-ui/react";
import React, { useState } from "react";
import ContractOption from "../../../../entities/ContractOption";
import ContractOptionType from "../../../../entities/ContractOptionType";
import useEntities from "../../../../hooks/useEntities";
import { ENDPOINTS } from "../../../../services/constants";

interface OptionsEditorProps {
  value: ContractOption[];
  onChange: (options: ContractOption[]) => void;
}

const OptionsEditor: React.FC<OptionsEditorProps> = ({ value, onChange }) => {
  const [selectedTypeId, setSelectedTypeId] = useState<number>(0);
  const [isActive, setIsActive] = useState(true);

  // Charger le catalogue via hook générique
  const { data: optionTypes = [] } = useEntities<ContractOptionType>({
    endpoint: ENDPOINTS.CONTRACTOPTIONTYPES,
  });

  const handleAdd = () => {
    if (selectedTypeId > 0) {
      const type = optionTypes.find((t) => t.id === selectedTypeId);
      if (!type) return;

      // éviter doublons
      if (value.some((opt) => opt.contractOptionTypeId === type.id)) return;

      const newOption: ContractOption = {
        id: 0, // temporaire côté front
        contractOptionTypeId: type.id,
        isActive,
        description: "",
        customParameters: "",
        optionType: type,
      };

      onChange([...value, newOption]);
      setSelectedTypeId(0);
      setIsActive(true);
    }
  };

  const handleRemove = (id: number) => {
    onChange(value.filter((opt) => opt.id !== id));
  };

  const handleToggleActive = (id: number, checked: boolean) => {
    onChange(
      value.map((opt) => (opt.id === id ? { ...opt, isActive: checked } : opt))
    );
  };

  return (
    <Box>
      {/* Zone d’ajout */}
      <HStack mb={3}>
        <Select
          placeholder="Choisir une option"
          value={selectedTypeId || ""}
          onChange={(e) => setSelectedTypeId(Number(e.target.value))}
        >
          {optionTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.category} - {t.label}
            </option>
          ))}
        </Select>

        <HStack>
          <Switch
            isChecked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            colorScheme="green"
            size="sm"
          />
          <Text fontSize="sm" color={isActive ? "green.600" : "red.600"}>
            {isActive ? "Active" : "Inactive"}
          </Text>
        </HStack>

        <Button size="sm" onClick={handleAdd} colorScheme="blue">
          Ajouter
        </Button>
      </HStack>

      {/* Liste des options */}
      {value.map((opt) => (
        <HStack
          key={`${opt.id}-${opt.contractOptionTypeId}`}
          spacing={3}
          mb={2}
          p={2}
          borderWidth="1px"
          borderRadius="md"
        >
          <Text flex="1">
            {opt.optionType
              ? `${opt.optionType.category} - ${opt.optionType.label}`
              : `Option #${opt.contractOptionTypeId}`}
          </Text>

          <HStack>
            <Switch
              size="sm"
              isChecked={opt.isActive}
              onChange={(e) => handleToggleActive(opt.id, e.target.checked)}
              colorScheme="green"
            />
            <Text fontSize="sm" color={opt.isActive ? "green.600" : "red.600"}>
              {opt.isActive ? "Active" : "Inactive"}
            </Text>
          </HStack>

          <Button
            size="xs"
            colorScheme="red"
            onClick={() => handleRemove(opt.id)}
          >
            Supprimer
          </Button>
        </HStack>
      ))}
    </Box>
  );
};

export default OptionsEditor;
