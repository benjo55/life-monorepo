import { Button, ButtonProps, useColorModeValue } from "@chakra-ui/react";

interface Props<T> extends ButtonProps {
  title?: string;
  handleClick: (t?: T) => void;
  entity?: T;
}

function MyButton<T>({ title, handleClick, entity, ...props }: Props<T>) {
  const bg = useColorModeValue("white", "blue.800");
  const color = useColorModeValue("blue.800", "white");
  const hoverBg = useColorModeValue("blue.800", "white");
  const hoverColor = useColorModeValue("white", "blue.800");
  const borderColor = useColorModeValue("brand.700", "white");

  return (
    <Button
      {...props}
      my={2}
      size="sm"
      variant="outline"
      bg={bg}
      color={color}
      borderColor={borderColor}
      borderWidth="1px"
      _hover={{
        bg: hoverBg,
        color: hoverColor,
        borderColor: hoverBg,
      }}
      onClick={() => handleClick(entity)}
    >
      {title}
    </Button>
  );
}

export default MyButton;
