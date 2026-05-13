import { Badge } from "@chakra-ui/react";

interface Props {
  itemsNumber: number;
}

const ItemsNumber = ({ itemsNumber: number }: Props) => {
  const color = number === 0 ? "red.500" : number > 3 ? "Green.500" : "Blue.500";

  return (
    <Badge
      fontSize="14px"
      fontWeight={800}
      paddingX={2}
      borderRadius="4px"
      backgroundColor={color}
    >
      {number}
    </Badge>
  );
};

export default ItemsNumber;
