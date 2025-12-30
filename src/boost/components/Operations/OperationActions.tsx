import { Button, HStack, Tooltip } from "@chakra-ui/react";

interface Props {
  handleClickPDF: () => void;
  handleClickReset: () => void;
  handleClickResetDefault: () => void;
}

const OperationActions = ({
  handleClickPDF,
  handleClickReset,
  handleClickResetDefault,
}: Props) => {
  return (
    <>
      <HStack p={2} width={"100%"}>
        <Button
          size={"sm"}
          w="full"
          colorScheme="blue"
          onClick={handleClickReset}
        >
          Réinitialiser
        </Button>
        <Tooltip hasArrow label="Liste d'opérations par défaut" bg="red.600">
          <Button
            size={"sm"}
            w="full"
            colorScheme="blue"
            onClick={handleClickResetDefault}
          >
            Opérations / défaut
          </Button>
        </Tooltip>
        <Tooltip
          hasArrow
          label="Générer un PDF résumant les hypothèses et le calcul du boost "
        >
          <Button
            size={"sm"}
            w="full"
            colorScheme="blue"
            onClick={handleClickPDF}
          >
            Générer un PDF
          </Button>
        </Tooltip>
      </HStack>
    </>
  );
};

export default OperationActions;
