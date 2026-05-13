import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Button,
  HStack,
  Link,
  List,
  ListItem,
  Tooltip,
  useColorMode,
  useDisclosure,
} from "@chakra-ui/react";
import { useRef, useState } from "react";
import { GiLifeBar } from "react-icons/gi";
import {
  MdDeleteForever,
  MdLibraryAdd,
  MdSystemUpdateAlt,
} from "react-icons/md";
import { Link as ReactRouterLink, useNavigate } from "react-router-dom";
import { dataBeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
import { dataContractForm } from "../../datas/dataContracts";
import Contract from "../../entities/Contract";
import {
  getCityLabelFromGeoJSON,
  notifyAction,
} from "../../functions/functions";
import useEntityDelete from "../../hooks/useEntityDelete";
import {
  Action,
  baseLife,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import {
  useBeneficiaryClauseStore,
  useContractStore,
  usePersonStore,
} from "../../storeEntity";
import CustomContainer from "../Commons/Basic/CustomContainer";
import HeaderContainer from "../Commons/Basic/HeaderContainer";
import EmptyEntityInfo from "../Commons/EmptyEntityInfo";
import { dateFrench } from "../../common/functions/functions";

const PersonContracts = () => {
  const { entity: person } = usePersonStore();
  const {
    setEntityId: setContractId,
    setEntity: setContract,
    setEntityForm: setContractForm,
  } = useContractStore();

  const {
    setEntityId: setBeneficiaryClauseId,
    setEntity: setBeneficiaryClause,
  } = useBeneficiaryClauseStore();

  const { colorMode } = useColorMode();
  const navigate = useNavigate();
  const contractDelete = useEntityDelete<Contract>(
    baseLife,
    ENDPOINTS.CONTRACTS,
    CACHE_KEYS.CONTRACTS,
    () => {},
  );

  const hoverBg = colorMode === "light" ? "gray.100" : "gray.700";

  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(
    null,
  );

  const handleUpdate = (contract: Contract) => {
    setContractId(contract.id);
    setContract(contract);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setContractForm(contract as any);
    navigate(`/contracts/${contract.id}`);
  };

  const handleDeleteConfirmation = (contract: Contract) => {
    setSelectedContract(contract);
    onOpen();
  };

  const confirmDelete = () => {
    if (selectedContract) {
      contractDelete.mutate(selectedContract.id, {
        onSuccess: () => {
          notifyAction(`🦄 Suppression Contrat id ${selectedContract.id}`);
          setTimeout(() => {
            navigate(`/persons/${selectedContract.personId}`);
          }, 100);
          onClose();
        },
        onError: (error) => {
          console.error("Erreur lors de la suppression :", error);
          notifyAction(
            `❌ Échec de la suppression du contrat id ${selectedContract.id}`,
          );
          onClose();
        },
      });
    }
  };

  if (!Array.isArray(person.contracts) || person.contracts.length === 0) {
    return (
      <EmptyEntityInfo
        title="Aucun contrat trouvé"
        subtitle="Ajoutez un contrat pour commencer."
        icon={MdLibraryAdd}
        actionText="Créer un contrat"
        onAction={() => {
          setContractForm({ ...dataContractForm, personId: person.id });
          navigate("/contracts/create", {
            state: {
              action: Action.CreateFrom,
              source: "person",
              personId: person.id,
              personLabel: `${person.firstName} ${
                person.lastName
              } - naissance le ${dateFrench(
                person.birthDate,
              )} à ${getCityLabelFromGeoJSON(person.birthCity)}`,
              person: {
                ...person,
                id: person.id,
              },
            },
          });
        }}
      />
    );
  }

  return (
    <>
      <CustomContainer>
        <HeaderContainer
          heading={`${person.contracts.length} ${
            person.contracts.length === 1 ? "contrat" : "contrats"
          }`}
        />
        <List spacing={1}>
          {person.contracts.map((contract) => (
            <ListItem
              alignItems="center"
              key={contract.id}
              _hover={{ bg: hoverBg, cursor: "pointer" }}
            >
              <HStack spacing={2} mr={2}>
                <Tooltip hasArrow label="Mettre à jour" bg="blue.600">
                  <Button
                    p={1}
                    minW="36px"
                    h="36px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    onClick={() => handleUpdate(contract)}
                  >
                    <MdSystemUpdateAlt size="24px" />
                  </Button>
                </Tooltip>

                <Tooltip
                  hasArrow
                  label={
                    contract.beneficiaryClauseId > 0
                      ? "Afficher la clause bénéficiaire"
                      : "Créer la clause bénéficiaire"
                  }
                  bg="blue.600"
                >
                  <Button
                    p={1}
                    minW="36px"
                    h="36px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    onClick={() => {
                      setBeneficiaryClauseId(0);

                      if (contract.beneficiaryClauseId > 0) {
                        navigate(
                          `/beneficiaryClauses/${contract.beneficiaryClauseId}`,
                        );
                      } else {
                        setBeneficiaryClause({
                          ...dataBeneficiaryClauseForm,
                          contract: { ...contract, person },
                          contractId: contract.id,
                          beneficiaries: [],
                          createdDate: new Date(),
                          updatedDate: new Date(),
                        });

                        navigate("/beneficiaryClauses/create", {
                          state: { action: Action.CreateFrom },
                        });
                      }
                    }}
                  >
                    <GiLifeBar
                      size="24px"
                      color={
                        contract.beneficiaryClauseId > 0 ? "purple" : "white"
                      }
                    />
                  </Button>
                </Tooltip>

                <Tooltip hasArrow label="Supprimer" bg="yellow.600">
                  <Button
                    p={1}
                    minW="36px"
                    h="36px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    onClick={() => handleDeleteConfirmation(contract)}
                  >
                    <MdDeleteForever size="24px" />
                  </Button>
                </Tooltip>

                <Link
                  as={ReactRouterLink}
                  to={`/persons/${person.id}/${contract.id}/${contract.productId}`}
                  textDecoration="none"
                  p={2}
                  color="inherit"
                  _hover={{
                    textDecoration: "underline",
                    color: colorMode === "light" ? "blue.500" : "blue.300",
                  }}
                >
                  {contract.contractNumber} : {contract.contractLabel}
                </Link>
              </HStack>
            </ListItem>
          ))}
        </List>
      </CustomContainer>

      {/* 🔒 Boîte de dialogue de confirmation */}
      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={onClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Confirmation de suppression
            </AlertDialogHeader>
            <AlertDialogBody>
              Êtes-vous sûr de vouloir supprimer ce contrat ? Cette action est
              irréversible.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose}>
                Annuler
              </Button>
              <Button colorScheme="red" onClick={confirmDelete} ml={3}>
                Supprimer
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
};

export default PersonContracts;
