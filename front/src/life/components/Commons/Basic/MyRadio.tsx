import {
  Box,
  FormControl,
  FormErrorMessage,
  Input,
  useRadio,
  UseRadioProps,
  useColorModeValue,
} from "@chakra-ui/react";

type RadioCardProps = {
  children: React.ReactNode;
  error?: string; // Ajout du message d'erreur
  isDisabled?: boolean; // Ajout du disabled
} & UseRadioProps;

const MyRadio = ({ children, error, isDisabled, ...props }: RadioCardProps) => {
  const { getInputProps, getRadioProps } = useRadio(props);

  const input = getInputProps({ disabled: isDisabled }); // Prise en compte de isDisabled
  const radio = getRadioProps();

  const checkedBg = useColorModeValue("blue.500", "blue.500");
  const checkedColor = useColorModeValue("white", "gray.900");
  const checkedBorder = useColorModeValue("blue.600", "blue.400");

  return (
    <FormControl isInvalid={!!error}>
      <Box as="label">
        <Input {...input} />
        <Box
          {...radio}
          cursor={isDisabled ? "not-allowed" : "pointer"} // Empêche le clic
          opacity={isDisabled ? 0.6 : 1} // Rend visuellement désactivé
          borderWidth="1px"
          borderRadius="md"
          boxShadow="md"
          _checked={{
            bg: checkedBg,
            color: checkedColor,
            borderColor: checkedBorder,
          }}
          _focus={{
            boxShadow: "outline",
          }}
          px={5}
          py={2}
        >
          {children}
        </Box>
      </Box>
      {/* Affichage du message d'erreur sous le champ */}
      {error && <FormErrorMessage>{error}</FormErrorMessage>}
    </FormControl>
  );
};

export default MyRadio;
