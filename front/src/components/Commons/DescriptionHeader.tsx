import { HStack, Button, useColorModeValue } from "@chakra-ui/react";
import DescriptionToggle from "./DescriptionToggle";
import { useDescriptionContext } from "../../context/DescriptionContext";
import { Field } from "../../components/Commons/interfaces";

interface Props {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fields: Field<any>[];
  toggleAll: () => void;
}

const DescriptionHeader = ({ fields, toggleAll }: Props) => {
  const { showDescriptions } = useDescriptionContext();

  const buttonBg = useColorModeValue("gray.300", "gray.700");
  const buttonColor = useColorModeValue("gray.800", "gray.200");
  const buttonHoverBg = useColorModeValue("gray.200", "gray.700");

  return (
    <HStack spacing={4}>
      <DescriptionToggle />
      {showDescriptions && (
        <Button
          size="sm"
          onClick={toggleAll}
          bg={buttonBg}
          color={buttonColor}
          _hover={{ bg: buttonHoverBg }}
        >
          {fields.every((f) => f.showDescriptions)
            ? "Replier toutes les descriptions"
            : "Déplier toutes les descriptions"}
        </Button>
      )}
    </HStack>
  );
};

export default DescriptionHeader;
