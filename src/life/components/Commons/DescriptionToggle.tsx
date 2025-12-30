import { HStack, Text, Switch } from "@chakra-ui/react";
import { useDescriptionContext } from "../../context/DescriptionContext";

const DescriptionToggle = () => {
  const { showDescriptions, setShowDescriptions } = useDescriptionContext();

  return (
    <HStack>
      <Switch
        id="toggle-descriptions"
        colorScheme="teal"
        size="md"
        isChecked={showDescriptions}
        onChange={() => setShowDescriptions(!showDescriptions)}
      />
      <Text>
        {showDescriptions ? "Descriptions visibles" : "Descriptions masquées"}
      </Text>
    </HStack>
  );
};

export default DescriptionToggle;
