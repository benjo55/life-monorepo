import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Badge,
  Button,
  FormControl,
  FormErrorMessage,
  HStack,
  IconButton,
  Input,
  List,
  ListItem,
  Select,
  Text,
  Tooltip,
} from "@chakra-ui/react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { dateFrench } from "../../common/functions/functions";
import { BeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
import BeneficiaryClause from "../../entities/BeneficiaryClause";
import { BeneficiaryClausePerson } from "../../entities/BeneficiaryClausePerson";
import Contract from "../../entities/Contract";
import { ClauseType } from "../../entities/enums/clauseType";
import Person from "../../entities/Person";
import { formatEuro, getCityLabelFromGeoJSON } from "../../functions/functions";
import {
  Action,
  baseLife,
  ENDPOINTS,
  EXTENDED_ENDPOINTS,
  RELATIONS,
} from "../../services/constants";
import { useBeneficiaryClauseStore } from "../../storeEntity";
import { handleSelectTypeahead, RenderTypeahead } from "../../utils/helpers";
import PremiumTable, {
  PremiumTableColumn,
} from "../Commons/Basic/PremiumTable";
import CustomContainer from "../Commons/Basic/CustomContainer";
import { FormProps } from "../Commons/interfaces";

type BeneficiaryReadRow = {
  personId: number;
  displayName: string;
  relation: string;
  percentage: number;
  latentShare: number | null;
};

const buildBeneficiariesReadTable = (
  beneficiaries: BeneficiaryClausePerson[],
  contract?: Contract,
) => {
  const contractCurrentValue = contract?.currentValue;

  const rows: BeneficiaryReadRow[] = beneficiaries.map((b) => {
    const percentage = Number(b.percentage ?? 0);
    return {
      personId: b.personId,
      displayName:
        b.person?.firstName && b.person?.lastName
          ? `${b.person.firstName} ${b.person.lastName}`
          : `Bénéficiaire #${b.personId}`,
      relation: b.relationWithClause || "Relation inconnue",
      percentage,
      latentShare:
        typeof contractCurrentValue === "number"
          ? (contractCurrentValue * percentage) / 100
          : null,
    };
  });

  const totalPercentage = rows.reduce((sum, row) => sum + row.percentage, 0);
  const totalLatentShare =
    typeof contractCurrentValue === "number"
      ? rows.reduce((sum, row) => sum + (row.latentShare ?? 0), 0)
      : null;

  const columns: PremiumTableColumn<BeneficiaryReadRow>[] = [
    {
      key: "beneficiary",
      header: "Bénéficiaire",
      render: (row) => <Text fontWeight="600">{row.displayName}</Text>,
    },
    {
      key: "relation",
      header: "Lien",
      render: (row) => <Text color="gray.600">{row.relation}</Text>,
    },
    {
      key: "percentage",
      header: "Quote-part",
      align: "right",
      render: (row) => (
        <Badge
          colorScheme="blue"
          variant="subtle"
          px={2}
          py={1}
          borderRadius="full"
        >
          {row.percentage.toLocaleString("fr-FR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
          {" %"}
        </Badge>
      ),
    },
    {
      key: "latent",
      header: "Part latente",
      align: "right",
      render: (row) => (
        <Text fontWeight="700" color="blue.700">
          {row.latentShare === null ? "-" : formatEuro(row.latentShare)}
        </Text>
      ),
    },
  ];

  return (
    <PremiumTable
      subtitle={
        typeof contractCurrentValue === "number"
          ? `Base de calcul contrat: ${formatEuro(contractCurrentValue)}`
          : "Base de calcul indisponible"
      }
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.personId}
      emptyLabel="Aucun bénéficiaire"
      summary={
        <>
          <Text
            fontWeight="700"
            color={totalPercentage === 100 ? "green.600" : "red.500"}
          >
            Total répartition:{" "}
            {totalPercentage.toLocaleString("fr-FR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
            {" %"}
          </Text>
          <Text fontWeight="800" color="blue.700">
            Total part latente:{" "}
            {totalLatentShare === null ? "-" : formatEuro(totalLatentShare)}
          </Text>
        </>
      }
    />
  );
};

export const generateBeneficiaryClauseFieldsRead = (
  entity: BeneficiaryClause,
  contract?: Contract, // ✅ Ajouté
): FormProps["fields"] => {
  console.log(
    "✅ READ-ONLY beneficiaries dans generateFieldsRead :",
    entity.beneficiaries,
  );

  const currentClause = ClauseType.find(
    (c) => c.clauseType === entity.clauseType,
  );

  return [
    {
      id: "clauseType",
      label: (
        <HStack spacing={2}>
          <Text>Type de clause</Text>
          {currentClause?.clauseExplanation && (
            <Tooltip
              label={currentClause.clauseExplanation}
              hasArrow
              bg="gray.700"
              color="white"
            >
              <span style={{ cursor: "help", fontSize: "1.2em" }}>ℹ️</span>
            </Tooltip>
          )}
        </HStack>
      ),
      value: entity.clauseType,
      group: "🌈 Caractéristiques",
      type: "select",
      items: ClauseType.map((c) => c.clauseType),
    },
    {
      id: "description",
      label: "Description",
      value: entity.description,
      type: "react",
      group: "🌈 Caractéristiques",
      description:
        "Ce champ est destiné à fournir des informations supplémentaires sur la clause",
      descriptionVariant: "warning",
    },
    {
      id: "status",
      label: "Statut de la clause",
      value: entity.status,
      group: "🌈 Caractéristiques",
      type: "radio",
      items: ["Active", "Inactive"],
    },
    {
      id: "contractId",
      label: "Contrat",
      value: contract
        ? `${contract.contractNumber} ${contract.contractLabel}`
        : "Contrat introuvable",
      link: `/contracts/${entity.contractId}`,
      onBeforeNavigate: () => {
        // Ici tu peux conserver la logique de navigation, si besoin
      },
      group: "📝 Contrat",
    },
    ...(entity.clauseType === "Nominative"
      ? [
          {
            id: "beneficiariesListRead",
            label: "Bénéficiaires",
            value: buildBeneficiariesReadTable(entity.beneficiaries, contract),
            group: "👤 Personnes bénéficiaires",
          },
        ]
      : []),
  ];
};

export const generateBeneficiaryClauseFieldsEdit = (
  entityForm: BeneficiaryClauseForm,
  action: Action,
  openModal: () => void,
  beneficiaries: BeneficiaryClausePerson[],
  handleRemoveBeneficiary: (index: number) => void,
  setBeneficiaries: React.Dispatch<
    React.SetStateAction<BeneficiaryClausePerson[]>
  >,
  logic: {
    selectedContractLabel: string;
    setSelectedContractLabel: (value: string) => void;
    selectedPersonLabel: string;
    setSelectedPersonLabel: (value: string) => void;
    balanceDisclosure: {
      isOpen: boolean;
      onOpen: () => void;
      onClose: () => void;
      cancelRef: React.RefObject<HTMLButtonElement>;
    };
  },
): FormProps["fields"] => {
  const { setEntityForm: setBeneficiaryClauseForm } =
    useBeneficiaryClauseStore.getState();
  const clauseId = useBeneficiaryClauseStore.getState().entity.id;

  const updateBeneficiaries = (updated: BeneficiaryClausePerson[]) => {
    setBeneficiaries(updated);
    setBeneficiaryClauseForm({
      ...entityForm,
      beneficiaries: updated,
    });
  };

  return [
    {
      id: "clauseType",
      label: "Type de clause",
      placeholder: "Choisir le type de clause",
      value: entityForm.clauseType ?? "",
      type: "radio",
      items: ClauseType.map((c) => c.clauseType),
      description: ClauseType.find(
        (c) => c.clauseType === entityForm.clauseType,
      )?.clauseExplanation,
      descriptionVariant: "info",
      group: "🌈 Caractéristiques",
    },
    {
      id: "description",
      label: "Description",
      type: "react",
      value: (
        <ReactQuill
          theme="snow"
          value={entityForm.description ?? ""}
          onChange={(value) => {
            setBeneficiaryClauseForm({
              ...entityForm,
              description: value,
            });
          }}
        />
      ),
      description:
        "Ce champ est destiné à fournir des informations supplémentaires sur la clause",
      descriptionVariant: "warning",
      group: "🌈 Caractéristiques",
    },
    {
      id: "status",
      label: "Statut de la clause",
      value: entityForm.status ?? "",
      type: "radio",
      items: ["Active", "Inactive"],
      description: "Indique si la clause est active et applicable.",
      descriptionVariant: "info",
      group: "🌈 Caractéristiques",
    },
    {
      id: "contractId",
      label: "Contrat",
      disabled: action === Action.CreateFrom || action === Action.Update,
      type: action === Action.Create ? "typeahead" : "text",
      placeholder: "Choisir le contrat",
      apiEndpoint: `${baseLife.baseURL}${ENDPOINTS.CONTRACTS}`,
      value:
        action !== Action.Create
          ? (logic.selectedContractLabel ?? "")
          : (entityForm.contractId ?? ""),
      onSelectTypeahead: (item: Contract) => {
        handleSelectTypeahead(item, "Contract", setBeneficiaryClauseForm);

        logic.setSelectedContractLabel(
          `${item.contractNumber} - ${item.contractLabel} - Personne : ${
            item.person?.firstName ?? ""
          } ${item.person?.lastName ?? ""} - naissance le ${
            item.person?.birthDate ? dateFrench(item.person.birthDate) : "?"
          } à ${
            item.person?.birthCity
              ? getCityLabelFromGeoJSON(item.person.birthCity)
              : "?"
          }`,
        );
      },

      renderTypeahead: (item: Contract) => (
        <RenderTypeahead
          item={item}
          label="Contrat sélectionné"
          fields={`${item?.contractNumber ?? ""} - ${
            item?.contractLabel ?? ""
          } - Personne : ${item?.person?.firstName ?? ""} ${
            item?.person?.lastName ?? ""
          } - naissance le ${
            item?.person?.birthDate ? dateFrench(item.person.birthDate) : "?"
          } à ${
            item?.person?.birthCity
              ? getCityLabelFromGeoJSON(item.person.birthCity)
              : "?"
          }`}
        />
      ),

      selectedItem: logic.selectedContractLabel ?? "",
      action: action,
      group: "📝 Contrat",
    },
    {
      id: "addBeneficiary",
      label: "Ajouter un bénéficiaire par création",
      type: "button",
      hidden: entityForm.clauseType !== "Nominative",
      title: "Ajouter un bénéficiaire",
      handleClick: openModal,
      disabled: entityForm.locked,
      description:
        "Ajoutez un bénéficiaire en remplissant le formulaire ci-dessous.",
      descriptionVariant: "info",
      group: "👤 Personne",
    },
    {
      id: "selectExistingBeneficiary",
      label: "Sélectionner une personne existante",
      type: "typeahead",
      placeholder: "Rechercher une personne existante...",
      value: logic.selectedPersonLabel ?? "",
      apiEndpoint: `${baseLife.baseURL}${EXTENDED_ENDPOINTS.PERSONS_TYPEAHEAD}`,
      onSelectTypeahead: (person: Person) => {
        const newB: BeneficiaryClausePerson = {
          clauseId,
          personId: person.id,
          person,
          percentage: 0,
          relationWithClause: "",
          createdDate: new Date(),
          updatedDate: new Date(),
          isNew: false,
        };

        if (!beneficiaries.some((b) => b.personId === person.id)) {
          updateBeneficiaries([...beneficiaries, newB]);
          logic.setSelectedPersonLabel("");
        }
      },
      renderTypeahead: (person: Person) => (
        <RenderTypeahead
          item={person}
          label="Personne"
          fields={`${person.firstName ?? ""} ${
            person.lastName ?? ""
          } - née le ${dateFrench(person.birthDate ?? "")} à ${
            getCityLabelFromGeoJSON(person.birthCity) ?? ""
          }`}
        />
      ),
      hidden: entityForm.clauseType !== "Nominative",
      selectedItem: logic.selectedPersonLabel ?? "",
      action: action,
      description:
        "Sélectionnez une personne existante pour ajouter un bénéficiaire à la clause.",
      descriptionVariant: "info",
      group: "👤 Personne",
    },
    {
      id: "balanceButton",
      label: "Équilibrer les répartitions",
      type: "react",
      hidden: entityForm.clauseType !== "Nominative",
      value: (
        <>
          <Button
            size="sm"
            colorScheme="blue"
            onClick={logic.balanceDisclosure.onOpen}
          >
            ⚖️ Équilibrer les répartitions
          </Button>
          <AlertDialog
            isOpen={logic.balanceDisclosure.isOpen}
            leastDestructiveRef={logic.balanceDisclosure.cancelRef}
            onClose={logic.balanceDisclosure.onClose}
          >
            <AlertDialogOverlay>
              <AlertDialogContent>
                <AlertDialogHeader fontSize="lg" fontWeight="bold">
                  Confirmation
                </AlertDialogHeader>
                <AlertDialogBody>
                  Voulez-vous vraiment répartir 100 % de manière équitable entre
                  tous les bénéficiaires ?
                </AlertDialogBody>
                <AlertDialogFooter>
                  <Button
                    ref={logic.balanceDisclosure.cancelRef}
                    onClick={logic.balanceDisclosure.onClose}
                  >
                    Annuler
                  </Button>
                  <Button
                    colorScheme="blue"
                    onClick={() => {
                      const count = beneficiaries.length;
                      if (count === 0) return;
                      const base = Math.floor(100 / count);
                      const remainder = 100 - base * count;
                      const updated = beneficiaries.map((b, index) => ({
                        ...b,
                        percentage: index === 0 ? base + remainder : base,
                      }));
                      updateBeneficiaries(updated);
                      logic.balanceDisclosure.onClose();
                    }}
                    ml={3}
                  >
                    Oui, équilibrer
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialogOverlay>
          </AlertDialog>
        </>
      ),
      group: "👤 Personne",
    },
    {
      id: "beneficiaryList",
      label: "Bénéficiaires",
      type: "react",
      hidden: entityForm.clauseType !== "Nominative",
      value: (
        <>
          {beneficiaries.length > 0 ? (
            <CustomContainer>
              <List spacing={2}>
                {beneficiaries.map((b, index) => (
                  <ListItem key={index}>
                    <HStack spacing={3} align="center">
                      <Text flex="1">
                        {b.person
                          ? `${b.person.firstName ?? ""} ${
                              b.person.lastName ?? ""
                            }`
                          : `Bénéficiaire #${b.personId}`}
                      </Text>
                      <Text>Répartition</Text>
                      <FormControl
                        isInvalid={
                          b.percentage === undefined ||
                          b.percentage === null ||
                          b.percentage < 0 ||
                          b.percentage > 100
                        }
                        isRequired
                        width="90px"
                      >
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          width="55px"
                          textAlign="right"
                          value={b.percentage ?? ""}
                          onChange={(e) => {
                            const updated = [...beneficiaries];
                            updated[index].percentage = Number(e.target.value);
                            updateBeneficiaries(updated);
                          }}
                        />
                        {(b.percentage === undefined ||
                          b.percentage === null) && (
                          <FormErrorMessage>Obligatoire</FormErrorMessage>
                        )}
                        {(b.percentage < 0 || b.percentage > 100) && (
                          <FormErrorMessage>Entre 0 et 100</FormErrorMessage>
                        )}
                      </FormControl>
                      <Text>%</Text>
                      <FormControl
                        isInvalid={!b.relationWithClause}
                        isRequired
                        width="150px"
                      >
                        <Select
                          placeholder="Relation / assuré"
                          value={b.relationWithClause ?? ""}
                          onChange={(e) => {
                            const updated = [...beneficiaries];
                            updated[index].relationWithClause = e.target.value;
                            updateBeneficiaries(updated);
                          }}
                        >
                          {RELATIONS.map((rel) => (
                            <option key={rel} value={rel}>
                              {rel}
                            </option>
                          ))}
                        </Select>
                        {!b.relationWithClause && (
                          <FormErrorMessage>Obligatoire</FormErrorMessage>
                        )}
                      </FormControl>
                      <IconButton
                        icon={<span>❌</span>}
                        aria-label="Supprimer"
                        size="sm"
                        colorScheme="red"
                        onClick={() => handleRemoveBeneficiary(index)}
                      />
                    </HStack>
                  </ListItem>
                ))}
                <ListItem
                  fontWeight="bold"
                  color={
                    beneficiaries.reduce(
                      (sum, b) => sum + Number(b.percentage ?? 0),
                      0,
                    ) === 100
                      ? "green.500"
                      : "red.500"
                  }
                >
                  Total :{" "}
                  {beneficiaries.reduce(
                    (sum, b) => sum + Number(b.percentage ?? 0),
                    0,
                  )}{" "}
                  %
                </ListItem>
              </List>
            </CustomContainer>
          ) : (
            <Text>Aucun bénéficiaire ajouté</Text>
          )}
        </>
      ),
      description:
        "Ajoutez des bénéficiaires à la clause en remplissant les informations ci-dessus.",
      descriptionVariant: "info",
      group: "👤 Personne",
    },
    {
      id: "locked",
      label: "Verrouillé",
      hidden: true,
      value: entityForm.locked,
    },
  ];
};
