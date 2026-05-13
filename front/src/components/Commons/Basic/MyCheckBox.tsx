import { Box, Input, useCheckbox, UseCheckboxProps } from "@chakra-ui/react";

type CheckboxCardProps = {
  isChecked?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  children: React.ReactNode;
} & UseCheckboxProps;

const MyCheckbox = ({
  isChecked: _isChecked,
  onChange,
  children,
  ...props
}: CheckboxCardProps) => {
  const { getInputProps, getCheckboxProps } = useCheckbox(props);

  const input = getInputProps({
    onChange: (event) => {
      if (onChange) {
        onChange(event as React.ChangeEvent<HTMLInputElement>);
      }
    },
  });
  const checkbox = getCheckboxProps();

  return (
    <Box as="label">
      <Input {...input} type="checkbox" />
      <Box
        {...checkbox}
        cursor="pointer"
        borderWidth="1px"
        borderRadius="md"
        boxShadow="md"
        _checked={{
          bg: "green.500",
          color: "white",
        }}
        _focus={{
          boxShadow: "outline",
        }}
        px={4}
        py={2}
        mx={1}
      >
        {children}
      </Box>
    </Box>
  );
};

export default MyCheckbox;
