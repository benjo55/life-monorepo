import { Box, Button, HStack, Input, InputGroup } from "@chakra-ui/react";
import { z } from "zod";
import useStoreBoost from "../../storeBoost";
import schemaCollecte from "../../entities/schemaCollecte";
import { ChangeEvent } from "react";

export type CollecteForm = z.infer<typeof schemaCollecte>;

const EditableCollecte = () => {
  const setCollecteId = useStoreBoost((s) => s.setCollecteId);

  const collecteForm = useStoreBoost((s) => s.collecteForm);
  const setCollecteForm = useStoreBoost((s) => s.setCollecteForm);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLSelectElement>
  ) => {
    var value: string | number | Date = event.target.value;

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

    setCollecteForm({
      ...collecteForm,
      [event.target.id]: value,
    });
  };

  return (
    <>
      <HStack>
        <Box width={"50%"}>Description Collecte :</Box>
        <InputGroup>
          <Input
            id="descriptionCollecte"
            type="text"
            placeholder="Description de la collecte"
            value={collecteForm.descriptionCollecte}
            onChange={handleChange}
          />
        </InputGroup>
      </HStack>
      <HStack>
        <Box width={"50%"}>Prénom Client :</Box>
        <InputGroup>
          <Input
            id="prenomClient"
            type="text"
            placeholder="Prénom du Client"
            value={collecteForm.prenomClient}
            onChange={handleChange}
            fontWeight={600}
          />
        </InputGroup>
      </HStack>
      <HStack>
        <Box width={"50%"}>Nom Client :</Box>
        <InputGroup>
          <Input
            id="nomClient"
            type="string"
            placeholder="Nom du Client"
            value={collecteForm.nomClient}
            onChange={handleChange}
            fontWeight={600}
          />
        </InputGroup>
      </HStack>
      <HStack>
        <Box width={"50%"}>Taux de boost Semestre 1 :</Box>
        <InputGroup>
          <Input
            id="tauxCollecte1"
            type="number"
            value={collecteForm.tauxCollecte1}
            onChange={handleChange}
          />
        </InputGroup>
      </HStack>
      <HStack>
        <Box width={"50%"}>Taux de boost Semestre 2 :</Box>
        <InputGroup>
          <Input
            id="tauxCollecte2"
            type="number"
            value={collecteForm.tauxCollecte2}
            onChange={handleChange}
          />
        </InputGroup>
      </HStack>
      <HStack>
        <Button size={"sm"} type="submit">
          Enregistrer
        </Button>

        <Button
          size={"sm"}
          colorScheme="red"
          type="button"
          onClick={() => setCollecteId(0)}
        >
          Annuler
        </Button>
      </HStack>
    </>
  );
};

export default EditableCollecte;
