import {
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Button,
  HStack,
  Text,
  useColorModeValue,
  Portal,
} from "@chakra-ui/react";
import { ChevronDownIcon } from "@chakra-ui/icons";
import { currencies } from "../../../entities/enums/currencies";

interface Props {
  value: string;
  onChange: (code: string) => void;
}

export default function CurrencyMenu({ value, onChange }: Props) {
  const selected = currencies.find((c) => c.code === value);

  // Couleurs adaptatives pour clair/sombre
  const bgColor = useColorModeValue("white", "gray.700");
  const borderColor = useColorModeValue("gray.200", "gray.600");

  return (
    <Menu placement="bottom-start" isLazy>
      <MenuButton as={Button} rightIcon={<ChevronDownIcon />}>
        {selected ? (
          <HStack>
            <span className={`fi fi-${selected.countryCode}`} />
            <Text>
              {selected.code} - {selected.name}
            </Text>
          </HStack>
        ) : (
          "Choisir une devise"
        )}
      </MenuButton>

      {/* ✅ Rendu dans un Portal pour éviter transparence et perte de focus */}
      <Portal>
        <MenuList
          bg={bgColor}
          border="1px solid"
          borderColor={borderColor}
          zIndex={2000} // haut pour rester au-dessus du reste
          boxShadow="xl"
        >
          {currencies.map((c) => (
            <MenuItem key={c.code} onClick={() => onChange(c.code)}>
              <HStack>
                <span className={`fi fi-${c.countryCode}`} />
                <Text>
                  {c.code} - {c.name}
                </Text>
              </HStack>
            </MenuItem>
          ))}
        </MenuList>
      </Portal>
    </Menu>
  );
}
