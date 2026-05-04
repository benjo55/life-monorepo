import { Button, Td, Tr } from "@chakra-ui/react";
import Operation from "../../entities/operations";
import useStoreBoost from "../../storeBoost";
import { notifyOperation } from "../../functions/functions";

interface Props {
  operation: Operation;
}
const ReadOnlyOperation = ({ operation }: Props) => {
  const setOperationId = useStoreBoost((s) => s.setOperationId);
  const operations = useStoreBoost((s) => s.operations);
  const setOperations = useStoreBoost((s) => s.setOperations);
  const setOperationForm = useStoreBoost((s) => s.setOperationForm);

  return (
    <Tr key={operation.id}>
      <Td>{operation.descriptionOperation}</Td>
      <Td>{operation.dateOperation.toLocaleDateString("fr-FR")}</Td>
      <Td>
        {operation.montantOperation.toLocaleString("fr-FR")}
        {" €"}
      </Td>
      <Td>{operation.categorieOperation}</Td>
      <Td>
        {operation.eligibleS1.toLocaleString("fr-FR")}
        {" €"}
      </Td>
      <Td>
        {operation.eligibleS2.toLocaleString("fr-FR")}
        {" €"}
      </Td>
      <Td>
        {operation.montantBoost.toLocaleString("fr-FR", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
        {" €"}
      </Td>
      <Td>
        <Button
          size={"sm"}
          onClick={() => {
            setOperationId(operation.id);
            setOperationForm({
              descriptionOperation: operation.descriptionOperation,
              dateOperation: operation.dateOperation,
              montantOperation: operation.montantOperation,
              categorieOperation: operation.categorieOperation,
            });
          }}
        >
          Editer
        </Button>
      </Td>
      <Td>
        <Button
          size={"sm"}
          colorScheme="red"
          onClick={() => {
            notifyOperation("🦄 Opération supprimée : ", operation);
            setOperations(operations.filter((e) => e.id !== operation.id));
            setOperationId(0);
          }}
        >
          Supprimer
        </Button>
      </Td>
    </Tr>
  );
};

export default ReadOnlyOperation;
