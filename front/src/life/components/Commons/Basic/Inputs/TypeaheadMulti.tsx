import {
  Box,
  FormLabel,
  CheckboxGroup,
  Stack,
  Checkbox,
} from "@chakra-ui/react";
import React from "react";
import Person from "../../../../entities/Person";

interface TypeaheadMultiProps {
  value: number[];
  options: Person[];
  onChange: (ids: number[]) => void;
  label?: string;
}

const TypeaheadMulti: React.FC<TypeaheadMultiProps> = ({
  value,
  options,
  onChange,
  label,
}) => {
  return (
    <Box>
      {label && <FormLabel>{label}</FormLabel>}
      <CheckboxGroup
        value={value.map(String)}
        onChange={(vals) => onChange(vals.map(Number))}
      >
        <Stack direction="column">
          {options.map((person) => (
            <Checkbox key={person.id} value={String(person.id)}>
              {person.firstName} {person.lastName}
            </Checkbox>
          ))}
        </Stack>
      </CheckboxGroup>
    </Box>
  );
};

export default TypeaheadMulti;
