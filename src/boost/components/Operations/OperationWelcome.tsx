import { Divider, Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import useStoreBoost from "../../storeBoost";
import schemaCollecte from "../../entities/schemaCollecte";
import EditableCollecte, { CollecteForm } from "../Collecte/EditableCollecte";
import ReadOnlyCollecte from "../Collecte/ReadOnlyCollecte";
import OperationWelcomeEntete from "./OperationWelcomeEntete";

const OperationWelcome = () => {
  const collecteId = useStoreBoost((s) => s.collecteId);
  const setCollecteId = useStoreBoost((s) => s.setCollecteId);
  const collecte = useStoreBoost((s) => s.collecte);
  const editFormData = useStoreBoost((s) => s.collecteForm);
  const setCollecte = useStoreBoost((s) => s.setCollecte);

  const {
    formState: {},
  } = useForm<CollecteForm>({ resolver: zodResolver(schemaCollecte) });

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setCollecte(editFormData);
          setCollecteId(0);
        }}
      >
        <OperationWelcomeEntete />
        <Divider margin={2} />
        <Stack spacing={2}>
          {collecteId === collecte.id ? (
            <EditableCollecte />
          ) : (
            <ReadOnlyCollecte />
          )}
        </Stack>
      </form>
    </>
  );
};

export default OperationWelcome;
