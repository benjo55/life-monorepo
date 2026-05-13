import {
  Box,
  FormControl,
  FormErrorMessage,
  Input,
  useRadio,
  UseRadioProps,
  useColorModeValue,
  HStack,
  Text,
  Badge,
} from "@chakra-ui/react";

type MyRadioProps = {
  children: React.ReactNode;
  error?: string;
  isDisabled?: boolean;
  highlight?: boolean;
  icon?: React.ReactElement;
  description?: string | React.ReactNode;
  badge?: string;
} & UseRadioProps;

const MyRadio = ({
  children,
  error,
  isDisabled,
  highlight: _highlight = false,
  icon,
  description,
  badge,
  ...props
}: MyRadioProps) => {
  const { getInputProps, getRadioProps } = useRadio(props);

  const input = getInputProps({ disabled: isDisabled });
  const radio = getRadioProps();

  /* ================= COLOR MODE SAFE ================= */

  const bg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.300", "gray.600");
  const textColor = useColorModeValue("gray.800", "gray.100");
  const descriptionColor = useColorModeValue("gray.600", "gray.400");

  const checkedBg = useColorModeValue("blue.600", "blue.500");
  const checkedText = "white";

  const hoverBg = useColorModeValue("gray.100", "gray.700");

  const badgeBg = useColorModeValue("blue.100", "blue.700");
  const badgeColor = useColorModeValue("blue.800", "blue.100");

  return (
    <FormControl isInvalid={!!error}>
      <Box as="label" display="block">
        <Input {...input} />

        <Box
          {...radio}
          cursor={isDisabled ? "not-allowed" : "pointer"}
          borderWidth="1px"
          borderRadius="xl"
          borderColor={borderColor}
          bg={bg}
          color={textColor}
          px={6}
          py={4}
          transition="all 0.25s ease"
          boxShadow="sm"
          _hover={
            isDisabled
              ? {}
              : {
                  bg: hoverBg,
                  transform: "translateY(-2px)",
                  boxShadow: "lg",
                }
          }
          _checked={{
            bg: checkedBg,
            color: checkedText,
            borderColor: checkedBg,
            boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
          }}
        >
          <HStack spacing={4} align="flex-start">
            {icon && (
              <Box fontSize="22px" color="inherit">
                {icon}
              </Box>
            )}

            <Box flex="1">
              <HStack justify="space-between" align="center">
                <Text fontWeight="semibold" color="inherit">
                  {children}
                </Text>

                {badge && (
                  <Badge
                    borderRadius="full"
                    px={3}
                    py={1}
                    fontSize="xs"
                    bg={badgeBg}
                    color={badgeColor}
                    _checked={{
                      bg: "whiteAlpha.300",
                      color: "white",
                    }}
                  >
                    {badge}
                  </Badge>
                )}
              </HStack>

              {description && (
                <Box
                  mt={1}
                  fontSize="sm"
                  color={descriptionColor}
                  _checked={{ color: "whiteAlpha.800" }}
                >
                  {description}
                </Box>
              )}
            </Box>
          </HStack>
        </Box>
      </Box>

      {error && <FormErrorMessage>{error}</FormErrorMessage>}
    </FormControl>
  );
};

export default MyRadio;
