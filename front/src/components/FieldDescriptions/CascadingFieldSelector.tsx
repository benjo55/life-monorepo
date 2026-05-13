import {
  Box,
  FormControl,
  FormLabel,
  HStack,
  Select,
  Spinner,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { useEntityColumns } from "../../hooks/useEntityColumns";
import { useEntityTables } from "../../hooks/useEntityTables";

interface Props {
  value: { entityName?: string; fieldName?: string };
  onChange: (v: { entityName?: string; fieldName?: string }) => void;
  isReadOnly?: boolean;
}

const CascadingFieldSelector: React.FC<Props> = ({
  value,
  onChange,
  isReadOnly,
}) => {
  const { tables, loading: loadingTables } = useEntityTables();
  const [selectedTable, setSelectedTable] = useState<string | undefined>(
    value.entityName,
  );
  const { columns, loading: loadingColumns } = useEntityColumns(selectedTable);

  // Si la value change depuis le parent, synchronise le state local :
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedTable(value.entityName);
  }, [value.entityName]);

  const handleTableChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const entityName = e.target.value || undefined;
    setSelectedTable(entityName);
    onChange({ entityName, fieldName: undefined }); // Reset fieldName sur changement d'entité
  };

  const handleColumnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({
      entityName: selectedTable,
      fieldName: e.target.value || undefined,
    });
  };

  return (
    <HStack spacing={6} align="flex-start">
      <FormControl isRequired maxW="280px">
        <FormLabel fontSize={"lg"} fontWeight={"bold"}>
          Entité (table dans SQL Server)
        </FormLabel>
        <Select
          placeholder="-- Sélectionner --"
          value={selectedTable ?? ""}
          onChange={handleTableChange}
          isDisabled={loadingTables || isReadOnly}
        >
          {tables.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
        {loadingTables && (
          <Box mt={2}>
            <Spinner size="sm" />
          </Box>
        )}
      </FormControl>
      <FormControl isRequired maxW="280px" isDisabled={!selectedTable}>
        <FormLabel fontSize={"lg"} fontWeight={"bold"}>
          Champ (colonne dans la table)
        </FormLabel>
        <Select
          placeholder="-- Sélectionner --"
          value={value.fieldName ?? ""}
          onChange={handleColumnChange}
          isDisabled={!selectedTable || loadingColumns || isReadOnly}
        >
          {columns.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        {loadingColumns && (
          <Box mt={2}>
            <Spinner size="sm" />
          </Box>
        )}
      </FormControl>
    </HStack>
  );
};

export default CascadingFieldSelector;
