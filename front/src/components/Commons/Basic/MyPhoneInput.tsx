import React, { useState } from "react";
import {
  Box,
  HStack,
  Input,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Portal,
  Button,
  Text,
  useColorMode,
} from "@chakra-ui/react";
import { ChevronDownIcon } from "@chakra-ui/icons";
import { parsePhoneNumberFromString, AsYouType } from "libphonenumber-js";
import { countries } from "./phoneCountries";

interface MyPhoneInputProps {
  value: string;
  onChange: (value: string, isValid: boolean) => void;
}

const MyPhoneInput: React.FC<MyPhoneInputProps> = ({ value, onChange }) => {
  const { colorMode } = useColorMode();

  // 🔹 On force la France comme pays par défaut
  const defaultCountry = countries.find((c) => c.code === "FR") || countries[0];

  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const [phone, setPhone] = useState(value);
  const [search, setSearch] = useState("");

  const inputBg = colorMode === "dark" ? "#1A202C" : "#FFFFFF";
  const textColor = colorMode === "dark" ? "#E2E8F0" : "#1A202C";
  const borderColor = colorMode === "dark" ? "#4A5568" : "#CBD5E0";

  const handlePhoneChange = (val: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const formatter = new AsYouType(selectedCountry.code as any);
    const formatted = formatter.input(val);

    setPhone(formatted);

    const fullNumber = `${selectedCountry.dialCode}${val.replace(/^0+/, "")}`;
    const parsed = parsePhoneNumberFromString(fullNumber);
    const valid = parsed ? parsed.isValid() : false;

    onChange(parsed?.formatInternational?.() ?? fullNumber, valid);
  };

  // filtrage dynamique
  const filteredCountries = countries.filter(
    (c) =>
      c.label.toLowerCase().includes(search.toLowerCase()) ||
      c.dialCode.includes(search),
  );

  return (
    <Box w="100%">
      <HStack spacing={2}>
        {/* Sélecteur pays avec drapeau */}
        <Menu placement="bottom-start" isLazy>
          <MenuButton
            as={Button}
            rightIcon={<ChevronDownIcon />}
            minW="140px"
            bg={inputBg}
            border="1px solid"
            borderColor={borderColor}
          >
            <HStack>
              <span className={`fi fi-${selectedCountry.code.toLowerCase()}`} />
              <Text>{selectedCountry.dialCode}</Text>
            </HStack>
          </MenuButton>
          <Portal>
            <MenuList zIndex={3000} maxH="300px" overflowY="auto">
              {/* Champ de recherche */}
              <Box p={2}>
                <Input
                  size="sm"
                  placeholder="Rechercher un pays..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoFocus
                />
              </Box>
              {filteredCountries.map((c) => (
                <MenuItem
                  key={c.code}
                  onClick={() => {
                    setSelectedCountry(c);
                    setSearch("");
                  }}
                >
                  <HStack>
                    <span className={`fi fi-${c.code.toLowerCase()}`} />
                    <Text>
                      {c.label} ({c.dialCode})
                    </Text>
                  </HStack>
                </MenuItem>
              ))}
            </MenuList>
          </Portal>
        </Menu>

        {/* Champ numéro */}
        <Input
          flex="1"
          value={phone}
          onChange={(e) => handlePhoneChange(e.target.value)}
          placeholder="Saisissez votre numéro"
          bg={inputBg}
          color={textColor}
          border={`1px solid ${borderColor}`}
          borderRadius="6px"
        />
      </HStack>
    </Box>
  );
};

export default MyPhoneInput;
