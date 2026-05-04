import { Button, VStack } from "@chakra-ui/react";
import useStoreBoost from "../../storeBoost";
import TextReadOnly from "../../../life/components/Commons/Basic/TextReadOnly";

const ReadOnlyCollecte = () => {
  const setCollecteId = useStoreBoost((s) => s.setCollecteId);
  const collecte = useStoreBoost((s) => s.collecte);

  return (
    <>
      <VStack align={"stretch"}>
        <TextReadOnly
          label="Collecte :"
          children={collecte.descriptionCollecte}
        />
        <TextReadOnly
          label="Client :"
          children={`${collecte.prenomClient} ${collecte.nomClient}`}
        />
        <TextReadOnly
          label="Taux de boost - Semestre 1 :"
          children={`${collecte.tauxCollecte1 * 100} %`}
        />
        <TextReadOnly
          label="Taux de boost - Semestre 2 :"
          children={`${collecte.tauxCollecte2 * 100} %`}
        />
        <Button size={"sm"} onClick={() => setCollecteId(collecte.id)}>
          Changer les données de la Collecte
        </Button>
      </VStack>
    </>
  );
};

export default ReadOnlyCollecte;
