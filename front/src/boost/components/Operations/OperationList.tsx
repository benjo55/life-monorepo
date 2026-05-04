import {
  Heading,
  Table,
  TableContainer,
  Tbody,
  Td,
  Tfoot,
  Th,
  Thead,
  Tr,
} from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import useStoreBoost from "../../storeBoost";
import schemaOperation from "../../entities/schemaOperation";
import EditableOperation from "./EditableOperation";
import { OperationForm } from "./OperationForm";
import ReadOnlyOperation from "./ReadOnlyOperation";
import { recalculBoosts, notifyOperation } from "../../functions/functions";
import Operation from "../../entities/operations";
import { Fragment } from "react";

const OperationList = () => {
  const operations = useStoreBoost((s) => s.operations);
  const setOperations = useStoreBoost((s) => s.setOperations);

  const operationId = useStoreBoost((s) => s.operationId);
  const setOperationId = useStoreBoost((s) => s.setOperationId);

  const operationFormData = useStoreBoost((s) => s.operationForm);
  const selectedCategory = useStoreBoost((s) => s.selectedCategory);

  const collecte = useStoreBoost((s) => s.collecte);

  const {
    formState: {},
  } = useForm<OperationForm>({ resolver: zodResolver(schemaOperation) });

  const visibleOperations = selectedCategory
    ? operations.filter((e) => e.categorieOperation === selectedCategory)
    : operations;

  function handleUpdateOperationSubmit(id: number, operation: OperationForm) {
    var newOperation: Operation = {
      id: id,
      descriptionOperation: operation.descriptionOperation,
      dateOperation: operation.dateOperation,
      montantOperation: +operation.montantOperation,
      categorieOperation: operation.categorieOperation,
      montantBoost: 0,
      eligibleS1: 0,
      eligibleS2: 0,
    };
    const index = operations.findIndex((operation) => operation.id === id);

    var newOperations = [...operations];
    newOperations.splice(index, 1, newOperation);
    recalculBoosts(collecte, newOperations);
    setOperations(newOperations);
    notifyOperation("🦄 Opération modifiée : ", newOperation);
  }

  if (visibleOperations.length === 0) return null;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleUpdateOperationSubmit(operationId, operationFormData);
        setOperationId(0);
      }}
    >
      <Heading size={"md"}>
        Boost Total en fin d'année :{" "}
        {visibleOperations
          .reduce((acc, operation) => operation.montantBoost + acc, 0)
          .toLocaleString("fr-FR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        {" €"}
      </Heading>
      <TableContainer>
        <Table variant="striped" size="sm">
          <Thead>
            <Tr>
              <Th>Description</Th>
              <Th>Date</Th>
              <Th>Opération</Th>
              <Th>Catégorie</Th>
              <Th>Eligible S1</Th>
              <Th>Eligible S2</Th>
              <Th>Boost</Th>
              <Th></Th>
              <Th></Th>
            </Tr>
          </Thead>
          <Tbody>
            {visibleOperations.map((operation) => (
              <Fragment key={operation.id}>
                {operationId === operation.id ? (
                  <EditableOperation />
                ) : (
                  <ReadOnlyOperation operation={operation} />
                )}
              </Fragment>
            ))}
          </Tbody>
          <Tfoot>
            <Tr>
              <Td></Td>
              <Td>Totaux</Td>
              <Td>
                Solde :{" "}
                {operations
                  .reduce(
                    (acc, operation) => operation.montantOperation + acc,
                    0
                  )
                  .toLocaleString("fr-FR")}
                {" €"}
              </Td>
              <Td></Td>

              <Td>
                Boost :{" "}
                {visibleOperations
                  .reduce((acc, operation) => operation.montantBoost + acc, 0)
                  .toLocaleString("fr-FR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                {" €"}
              </Td>
              <Td></Td>
              <Td></Td>
              <Td></Td>
            </Tr>
          </Tfoot>
        </Table>
      </TableContainer>
    </form>
  );
};

export default OperationList;
