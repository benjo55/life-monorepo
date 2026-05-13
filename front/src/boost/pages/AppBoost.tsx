import { Divider, SimpleGrid } from "@chakra-ui/react";
import { nanoid } from "nanoid";
import { useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Modal from "../../common/Modal/Modal";
import CustomContainer from "../../components/Commons/Basic/CustomContainer";
import OperationActions from "../components/Operations/OperationActions";
import OperationFilter from "../components/Operations/OperationFilter";
import OperationsForm, {
  OperationForm,
} from "../components/Operations/OperationForm";
import OperationHeader from "../components/Operations/OperationHeader";
import OperationList from "../components/Operations/OperationList";
import OperationWelcome from "../components/Operations/OperationWelcome";
import OperationsPdf from "../components/Pdf/OperationsPdf";
import { dataOperations as defaultDataOperations } from "../datas/dataOperations";
import Operation from "../entities/operations";
import {
  calculBoost,
  eligible,
  notifyOperation,
  recalculBoosts,
} from "../functions/functions";
import useStoreBoost from "../storeBoost";

function AppBoost() {
  // Données;
  const [isOpenPDF, setIsOpenPDF] = useState(false);

  const operations = useStoreBoost((s) => s.operations);
  const setSelectedCategory = useStoreBoost((s) => s.setSelectedCategory);
  const setOperations = useStoreBoost((s) => s.setOperations);

  const collecte = useStoreBoost((s) => s.collecte);

  // Comportement;

  function handleCreateOperationSubmit(operation: OperationForm) {
    const eligibleS1: number = eligible(
      operations,
      operation.dateOperation,
      operation.montantOperation,
      1
    );
    const eligibleS2: number = eligible(
      operations,
      operation.dateOperation,
      operation.montantOperation,
      2
    );
    const montantBoost: number = calculBoost(
      collecte,
      operation.dateOperation,
      eligibleS1,
      eligibleS2
    );
    const newOperation: Operation = {
      ...operation,
      montantBoost: montantBoost,
      eligibleS1: eligibleS1,
      eligibleS2: eligibleS2,
      id: parseInt(nanoid()),
    };
    setOperations(
      [...operations, newOperation].sort(function (
        d1: Operation,
        d2: Operation
      ) {
        return d1.dateOperation.getTime() - d2.dateOperation.getTime();
      })
    );
    notifyOperation("🦄 Opération créée : ", newOperation);
  }

  recalculBoosts(collecte, operations);

  // Affichage;
  return (
    <>
      {isOpenPDF ? (
        <Modal
          title="Fermer PDF et Revenir aux Opérations"
          handleClose={() => setIsOpenPDF(false)}
          isOpen={isOpenPDF}
        >
          <OperationsPdf />
        </Modal>
      ) : (
        <>
          <ToastContainer />
          <OperationHeader />
          <SimpleGrid
            columns={{ sm: 1, md: 1, lg: 2, xl: 2 }}
            maxW={"100%"}
            spacing={2}
            paddingRight={4}
          >
            <CustomContainer>
              <OperationWelcome />
              <Divider m={2} />
              <OperationActions
                handleClickPDF={() => setIsOpenPDF(true)}
                handleClickReset={() => setOperations([])}
                handleClickResetDefault={() =>
                  setOperations(defaultDataOperations)
                }
              />
            </CustomContainer>
            <CustomContainer>
              <OperationsForm
                onSubmit={(operation) => {
                  handleCreateOperationSubmit(operation);
                }}
              />
              <Divider m={2} />
              <OperationFilter
                onSelectCategory={(categorie) => setSelectedCategory(categorie)}
              />
            </CustomContainer>
          </SimpleGrid>
          <SimpleGrid
            maxW={"99%"}
            columns={{ sm: 1, md: 1, lg: 1, xl: 1 }}
            spacing={2}
          >
            <CustomContainer>
              <OperationList />
            </CustomContainer>
          </SimpleGrid>
        </>
      )}
    </>
  );
}

export default AppBoost;
