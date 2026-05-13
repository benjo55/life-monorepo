import { Button, Input, Select, Td, Tr } from "@chakra-ui/react";
import { ChangeEvent } from "react";
import useStoreBoost from "../../storeBoost";
import categories from "../../entities/categories";

const EditableOperation = () => {
  const setOperationId = useStoreBoost((s) => s.setOperationId);

  const operationForm = useStoreBoost((s) => s.operationForm);
  const setOperationForm = useStoreBoost((s) => s.setOperationForm);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLSelectElement>
  ) => {
    let value: string | number | Date = event.target.value;

    switch (event.target.type) {
      case "date":
        value = new Date(event.target.value);
        break;
      case "text":
        value = event.target.value;
        break;
      case "number":
        value = +event.target.value;
        break;
      case "select-one":
        value = event.target.value;
        break;

      default:
        break;
    }

    setOperationForm({
      ...operationForm,
      [event.target.id]: value,
    });
  };

  return (
    <Tr key={operationForm.descriptionOperation}>
      <Td width={"50%"}>
        <Input
          id="descriptionOperation"
          type="text"
          placeholder="Description de l'opération"
          value={operationForm.descriptionOperation}
          onChange={handleChange}
        />
      </Td>
      <Td>{operationForm.dateOperation.toLocaleDateString("fr-FR")}</Td>
      <Td width={"20%"}>
        <Input
          id="montantOperation"
          type="number"
          placeholder="Montant de l'opération"
          value={operationForm.montantOperation}
          onChange={handleChange}
          fontWeight={600}
        />
      </Td>
      <Td width={"30%"}>
        <Select
          id="categorieOperation"
          value={operationForm.categorieOperation}
          onChange={handleChange}
        >
          {(Object.keys(categories) as Array<keyof typeof categories>).map(
            (categorie) => (
              <option key={categorie} value={categories[categorie]}>
                {categories[categorie]}
              </option>
            )
          )}
        </Select>
      </Td>

      <Td>
        <Button size={"sm"} colorScheme="pink" type="submit">
          Enregistrer
        </Button>
      </Td>
      <Td>
        <Button
          size={"sm"}
          colorScheme="green"
          type="button"
          onClick={() => setOperationId(0)}
        >
          Annuler
        </Button>
      </Td>
    </Tr>
  );
};

export default EditableOperation;
