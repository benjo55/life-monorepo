import { HStack, Input, Text } from "@chakra-ui/react";

interface Props {
  value: number;
  onChange: (value: number) => void;
  label?: string; // ✅ dynamique
  isReadOnly?: boolean;
  placeholder?: string;
}

const AmountInput: React.FC<Props> = ({
  value,
  onChange,
  label,
  isReadOnly,
  placeholder,
}) => {
  return (
    <HStack align="center" spacing={4}>
      <Text fontWeight="medium" minW="180px">
        {label}
      </Text>

      <Input
        flex="1"
        type="number"
        value={value === 0 ? "" : value}
        borderWidth="5px"
        py="20px"
        placeholder={placeholder ?? "Saisir un montant"}
        textAlign="right"
        fontWeight="bold"
        fontSize="lg"
        color={value ? "blue.600" : "gray.500"}
        bg="white"
        transition="all 0.2s ease"
        _focus={{
          borderColor: "blue.500",
          boxShadow: `
        0 0 0 2px rgba(66, 153, 225, 0.4),
        0 8px 16px rgba(0, 0, 0, 0.1),
        inset 0 1px 2px rgba(255,255,255,0.6)
      `,
          transform: "translateY(-3px) scale(1.02)",
        }}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") {
            onChange(0);
            return;
          }
          const v = Number(raw);
          if (isNaN(v)) return;
          onChange(v);
        }}
        isReadOnly={isReadOnly}
      />
    </HStack>
  );
};

export default AmountInput;
