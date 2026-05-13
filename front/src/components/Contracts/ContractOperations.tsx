// ContractOperations.tsx
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Box,
  Button,
  Center,
  HStack,
  Link,
  List,
  ListItem,
  Spinner,
  Text,
  Tooltip,
  useColorMode,
  useDisclosure,
} from "@chakra-ui/react";
import { useRef, useState } from "react";
import {
  MdDeleteForever,
  MdLibraryAdd,
  MdSystemUpdateAlt,
} from "react-icons/md";
import {
  Link as ReactRouterLink,
  useNavigate,
  useParams,
} from "react-router-dom";
import { dateFrench } from "../../common/functions/functions";
import Operation from "../../entities/Operation";
import { notifyAction } from "../../functions/functions";
import useEntityDelete from "../../hooks/useEntityDelete";
import {
  Action,
  baseLife,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import { useOperationStore } from "../../storeEntity";
import CustomContainer from "../Commons/Basic/CustomContainer";
import HeaderContainer from "../Commons/Basic/HeaderContainer";
import EmptyEntityInfo from "../Commons/EmptyEntityInfo";
import { useOperationsByContract } from "./useOperationsByContract";

const ContractOperations = () => {
  const { id } = useParams<{ id: string }>();
  const contractId = Number(id);

  const {
    setEntityId: setOperationId,
    setEntity: setOperation,
    setEntityForm: setOperationForm,
  } = useOperationStore();

  // ✅ On appelle directement avec contractId (issu de l’URL)
  const { data: operations, isLoading } = useOperationsByContract(contractId);

  const { colorMode } = useColorMode();
  const navigate = useNavigate();
  const operationDelete = useEntityDelete<Operation>(
    baseLife,
    ENDPOINTS.OPERATIONS,
    CACHE_KEYS.OPERATIONS,
    () => {},
  );

  const hoverBg = colorMode === "light" ? "gray.100" : "gray.700";

  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [selectedOperation, setSelectedOperation] = useState<Operation | null>(
    null,
  );

  const handleUpdate = (operation: Operation) => {
    setOperationId(operation.id);
    setOperation(operation);
    setOperationForm({ ...operation });
    navigate(`/operations/${operation.id}`);
  };

  const handleDeleteConfirmation = (operation: Operation) => {
    setSelectedOperation(operation);
    onOpen();
  };

  const confirmDelete = () => {
    if (selectedOperation) {
      operationDelete.mutate(selectedOperation.id, {
        onSuccess: () => {
          notifyAction(`🦄 Suppression opération id ${selectedOperation.id}`);
          setTimeout(() => {
            navigate(`/contracts/${selectedOperation.contractId}`);
          }, 100);
          onClose();
        },
        onError: (error) => {
          console.error("Erreur lors de la suppression :", error);
          notifyAction(
            `❌ Échec de la suppression de l’opération id ${selectedOperation.id}`,
          );
          onClose();
        },
      });
    }
  };

  // ✅ Loading spinner
  if (isLoading) {
    return (
      <Center mt={6}>
        <Spinner size="lg" />
      </Center>
    );
  }

  // ✅ Aucune opération trouvée
  if (!operations || operations.length === 0) {
    return (
      <EmptyEntityInfo
        title="Aucune opération trouvée"
        subtitle="Ajoutez une opération pour commencer."
        icon={MdLibraryAdd}
        actionText="Créer une opération"
        onAction={() => {
          setOperationForm({
            contractId: contractId,
            type: "Payment",
            amount: 0,
          } as Operation);
          navigate("/operations/create", {
            state: {
              action: Action.CreateFrom,
              source: "contract",
              contractId,
            },
          });
        }}
      />
    );
  }

  const operationLabels: Record<string, { label: string; sign: number }> = {
    InitialPayment: { label: "Versement initial", sign: +1 },
    ScheduledPayment: { label: "Versement programmé", sign: +1 },
    FreePayment: { label: "Versement libre", sign: +1 },

    PartialWithdrawal: { label: "Rachat partiel", sign: -1 },
    ScheduledWithdrawal: { label: "Rachat programmé", sign: -1 },
    TotalWithdrawal: { label: "Rachat total", sign: -1 },
    ManagementFee: { label: "Frais de gestion", sign: -1 },
    OperationFee: { label: "Frais d'opération", sign: -1 },

    Arbitrage: { label: "Arbitrage", sign: 0 },
    Advance: { label: "Avance", sign: 0 },
    Succession: { label: "Succession", sign: 0 },
    Donation: { label: "Donation", sign: 0 },
    BeneficiaryChange: { label: "Changement de bénéficiaire", sign: 0 },
    Pledge: { label: "Nantissement", sign: 0 },
    ConversionToAnnuity: { label: "Conversion en rente", sign: 0 },
  };

  const totalOperations = operations.length;
  const totalAmount = operations.reduce((sum, op) => {
    const meta = operationLabels[op.type] ?? { sign: 0 };
    return sum + (op.amount ?? 0) * (meta.sign ?? 0);
  }, 0);

  return (
    <>
      <CustomContainer>
        <HeaderContainer
          heading={`${totalOperations} opération${
            totalOperations > 1 ? "s" : ""
          } (total : ${totalAmount.toLocaleString("fr-FR", {
            style: "currency",
            currency: "EUR",
          })})`}
        />

        <List spacing={1}>
          {operations
            .slice()
            .sort(
              (a, b) =>
                new Date(a.operationDate).getTime() -
                new Date(b.operationDate).getTime(),
            )
            .map((operation) => {
              const meta = operationLabels[operation.type] ?? {
                label: operation.type,
                sign: 0,
              };
              const signedAmount = (operation.amount ?? 0) * (meta.sign ?? 0);
              const displayAmount = operation.amount ?? 0;
              const color =
                signedAmount < 0
                  ? "red.500"
                  : signedAmount > 0
                    ? "blue.500"
                    : "gray.600";

              return (
                <ListItem
                  alignItems="center"
                  key={operation.id}
                  _hover={{ bg: hoverBg, cursor: "pointer" }}
                >
                  <HStack spacing={2} mr={2} w="100%">
                    {/* Bouton mise à jour */}
                    <Tooltip hasArrow label="Mettre à jour" bg="blue.600">
                      <Button
                        p={1}
                        minW="36px"
                        h="36px"
                        isDisabled
                        onClick={() => handleUpdate(operation)}
                      >
                        <MdSystemUpdateAlt size="24px" />
                      </Button>
                    </Tooltip>

                    {/* Bouton suppression */}
                    <Tooltip hasArrow label="Supprimer" bg="yellow.600">
                      <Button
                        p={1}
                        minW="36px"
                        h="36px"
                        isDisabled
                        onClick={() => handleDeleteConfirmation(operation)}
                      >
                        <MdDeleteForever size="24px" />
                      </Button>
                    </Tooltip>

                    {/* Date + type */}
                    <Link
                      as={ReactRouterLink}
                      to={`/contracts/${contractId}/operations/${operation.id}`}
                      p={2}
                      color="inherit"
                      flex="1"
                      _hover={{
                        textDecoration: "underline",
                        color: colorMode === "light" ? "blue.500" : "blue.300",
                      }}
                    >
                      {dateFrench(operation.operationDate)} — {meta.label}
                    </Link>

                    {/* Montant aligné à droite */}
                    <Box minW="140px" textAlign="right">
                      <Text color={color} fontWeight="bold">
                        {signedAmount < 0
                          ? `- ${Math.abs(displayAmount).toLocaleString(
                              "fr-FR",
                              {
                                style: "currency",
                                currency: "EUR",
                              },
                            )}`
                          : displayAmount.toLocaleString("fr-FR", {
                              style: "currency",
                              currency: "EUR",
                            })}
                      </Text>
                    </Box>
                  </HStack>
                </ListItem>
              );
            })}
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
              Êtes-vous sûr de vouloir supprimer cette opération ? Cette action
              est irréversible.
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

export default ContractOperations;
