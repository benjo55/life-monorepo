import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Badge,
  Button,
  HStack,
  Link,
  ListItem,
  Text,
  UnorderedList,
} from "@chakra-ui/react";
import type { NavigateFunction } from "react-router-dom";
import {
  convertToDatetimeLocalFormat,
  dateFrench,
} from "../../common/functions/functions";
import { ContractForm } from "../../datas/dataContracts";
import Contract from "../../entities/Contract";
import { contractStatus } from "../../entities/enums/contractStatus";
import { contractType } from "../../entities/enums/contractType";
import Person from "../../entities/Person";
import Product from "../../entities/Product";
import {
  formatDateTimeFr,
  formatEuro,
  getCityLabelFromGeoJSON,
} from "../../functions/functions";
import { Action, baseLife, ENDPOINTS } from "../../services/constants";
import {
  useContractStore,
  usePersonStore,
  useProductStore,
} from "../../storeEntity";
import { handleSelectTypeahead, RenderTypeahead } from "../../utils/helpers";
import CurrencyMenu from "../Commons/Basic/CurrencyMenu";
import FullAddressPopover from "../Commons/FullAddressDetails";
import { FormProps } from "../Commons/interfaces";
import CompartmentsEditor from "./ContractCompartmentsEditor";
import ContractCompartmentsView from "./ContractCompartmentsView";

const parseAddressLabel = (
  address: string | Record<string, unknown> | null | undefined,
) => {
  if (!address) return "";

  try {
    // Si c'est déjà un objet (cas refetch ou EF)
    const parsed = typeof address === "string" ? JSON.parse(address) : address;

    return parsed?.properties?.label || "";
  } catch (error) {
    console.error("Erreur de parsing JSON pour l'adresse :", address, error);
    return "";
  }
};

// ----------------- LECTURE -----------------
export const generateContractFieldsRead = (
  contract: Contract,
  navigate: NavigateFunction,
  person?: Person,
  product?: Product,
): FormProps["fields"] => {
  return [
    // -- 📄 CONTRAT --
    {
      id: "contractNumber",
      label: "Numéro de contrat",
      value: String(contract.contractNumber),
      group: "📄 Contrat",
    },
    {
      id: "contractLabel",
      label: "Libellé",
      value: contract.contractLabel,
      group: "📄 Contrat",
    },
    {
      id: "contractType",
      label: "Type de contrat",
      value: contract.contractType,
      group: "📄 Contrat",
    },
    {
      id: "status",
      label: "Statut",
      value: contract.status,
      group: "📄 Contrat",
    },
    {
      id: "dateSign",
      label: "Date de signature",
      value: formatDateTimeFr(contract.dateSign) || "Non renseignée",
      group: "📄 Contrat",
    },
    {
      id: "dateEffect",
      label: "Date d'effet",
      value: formatDateTimeFr(contract.dateEffect) || "Non renseignée",
      group: "📄 Contrat",
    },
    {
      id: "dateMaturity",
      label: "Date d'échéance",
      value: contract.dateMaturity
        ? formatDateTimeFr(contract.dateMaturity)
        : "N/A",
      group: "📄 Contrat",
    },
    {
      id: "currency",
      label: "Devise",
      value: contract.currency,
      group: "📄 Contrat",
    },

    // -- 🏠 ADRESSES --
    {
      id: "postalAddress",
      label: "Adresse postale",
      type: "react",
      value: contract.postalAddress ? (
        <FullAddressPopover address={contract.postalAddress}>
          {parseAddressLabel(contract.postalAddress) || "Non spécifiée"}
        </FullAddressPopover>
      ) : (
        "Non spécifiée"
      ),
      group: "🏠 Adresse",
    },
    {
      id: "taxAddress",
      label: "Adresse fiscale",
      type: "react",
      value: contract.taxAddress ? (
        <FullAddressPopover address={contract.taxAddress}>
          {parseAddressLabel(contract.taxAddress) || "Non spécifiée"}
        </FullAddressPopover>
      ) : (
        "Non spécifiée"
      ),
      group: "🏠 Adresse",
    },

    // -- 🔗 LIENS --
    {
      id: "personId",
      label: "Titulaire du contrat",
      value: person
        ? `${person.firstName} ${person.lastName}`
        : "Personne introuvable",
      link: `/persons/${contract.personId}`,
      onBeforeNavigate: () => {
        usePersonStore.getState().setEntityId(0);
        usePersonStore.getState().setEntity(person ?? ({} as Person));
        usePersonStore.getState().setEntityForm(person ?? ({} as Person));
      },
      group: "🔗 Liens",
    },
    {
      id: "productId",
      label: "Produit",
      value: product
        ? `${product.productCode} ${product.productName}`
        : "Produit introuvable",
      link: `/products/${contract.productId}`,
      onBeforeNavigate: () => {
        useProductStore.getState().setEntityId(0);
        useProductStore.getState().setEntity(product ?? ({} as Product));
        useProductStore.getState().setEntityForm(product ?? ({} as Product));
      },
      group: "🔗 Liens",
    },
    {
      id: "beneficiaryClause",
      label: "Clause bénéficiaire",
      type: "react",
      value: contract.beneficiaryClauseId ? (
        <Button
          variant="link"
          colorScheme="blue"
          onClick={() =>
            navigate(`/beneficiaryClauses/${contract.beneficiaryClauseId}`)
          }
        >
          Voir la clause
        </Button>
      ) : (
        <Text color="gray.400">Aucune clause bénéficiaire définie</Text>
      ),
      group: "🔗 Liens",
    },

    // -- 👤 ASSURÉS --
    {
      id: "insuredPersons",
      label: "Assurés",
      type: "react",
      value:
        contract.insuredPersons && contract.insuredPersons.length > 0 ? (
          <UnorderedList>
            {contract.insuredPersons.map((p) => (
              <ListItem key={p.id}>
                {p.firstName} {p.lastName}
              </ListItem>
            ))}
          </UnorderedList>
        ) : (
          <Text color="gray.400">Aucun assuré</Text>
        ),
      group: "👤 Assurés",
    },

    // -- 👤 COMPARTIMENTS --
    {
      id: "compartments",
      label: "Compartiments",
      type: "react",
      value: (
        <ContractCompartmentsView compartments={contract.compartments ?? []} />
      ),
      group: "📂 Compartiments",
    },

    // -- ⚙️ OPTIONS --
    {
      id: "options",
      label: "Options du contrat",
      type: "react",
      value:
        contract.options && contract.options.length > 0 ? (
          <Accordion allowToggle>
            {contract.options
              .slice()
              .sort((a, b) => Number(b.isActive) - Number(a.isActive))
              .map((o, index) => {
                const type = o.optionType;
                return (
                  <AccordionItem key={o.id || `option-${index}`}>
                    <h2>
                      <AccordionButton>
                        <HStack flex="1" justify="space-between">
                          <Text fontWeight="bold">{type?.label}</Text>
                          <Badge colorScheme={o.isActive ? "green" : "red"}>
                            {o.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </HStack>
                        <AccordionIcon />
                      </AccordionButton>
                    </h2>
                    <AccordionPanel pb={4}>
                      {o.description && (
                        <Text fontSize="sm" color="gray.600" mb={1}>
                          {o.description}
                        </Text>
                      )}
                      {type && (
                        <Text fontSize="xs" color="gray.500">
                          🎯 {type.objective} — ⚙️ {type.mechanism}
                        </Text>
                      )}
                    </AccordionPanel>
                  </AccordionItem>
                );
              })}
          </Accordion>
        ) : (
          <Text color="gray.400">Aucune option</Text>
        ),
      group: "⚙️ Options",
    },

    // -- 📄 DOCUMENTS --
    {
      id: "documents",
      label: "Documents",
      type: "react",
      value:
        contract.documents && contract.documents.length > 0 ? (
          <UnorderedList>
            {contract.documents.map((d, index) => (
              <ListItem key={d.id || `doc-${index}`}>
                <Link
                  href={d.url}
                  isExternal
                  color="blue.600"
                  fontWeight="bold"
                >
                  {d.fileName}
                </Link>
              </ListItem>
            ))}
          </UnorderedList>
        ) : (
          <Text color="gray.400">Aucun document</Text>
        ),
      group: "📄 Documents",
    },

    // -- 💰 FINANCIER --
    {
      id: "initialPremium",
      label: "Versement initial",
      value: formatEuro(contract.initialPremium),
      group: "💰 Financier",
    },
    {
      id: "totals",
      label: "Flux cumulés",
      type: "react",
      value: (
        <HStack spacing={4}>
          <Badge colorScheme="green" variant="solid">
            +{formatEuro(contract.totalPayments)}
          </Badge>
          <Badge colorScheme="red" variant="solid">
            −{formatEuro(contract.totalWithdrawals)}
          </Badge>
        </HStack>
      ),
      group: "💰 Financier",
    },
    {
      id: "netInvested",
      label: "Net investi",
      type: "react",
      value: (
        <HStack>
          <Badge colorScheme="blue" variant="solid" px={2} py={1}>
            {formatEuro(
              (contract.totalPayments ?? 0) - (contract.totalWithdrawals ?? 0),
            )}
          </Badge>
          <Text color="gray.600" fontSize="sm">
            Versements - retraits
          </Text>
        </HStack>
      ),
      group: "💰 Financier",
    },
    {
      id: "currentValue",
      label: "Valeur actuelle",
      type: "react",
      value: (
        <HStack>
          <Badge colorScheme="blue" variant="subtle" px={2} py={1}>
            {formatEuro(contract.currentValue)}
          </Badge>
          <Text color="gray.600" fontSize="sm">
            Montant total actuel
          </Text>
        </HStack>
      ),
      group: "💰 Financier",
    },
    {
      id: "redemptionValue",
      label: "Valeur de rachat",
      value: formatEuro(contract.redemptionValue),
      group: "💰 Financier",
    },
  ];
};

// ----------------- EDITION -----------------
export const generateContractFieldsEdit = (
  entityForm: ContractForm,
  action: Action,
  logic?: {
    selectedProductLabel?: string;
    setSelectedProductLabel?: (value: string) => void;
    selectedPersonLabel?: string;
    setSelectedPersonLabel?: (value: string) => void;
    balanceDisclosure: {
      isOpen: boolean;
      onOpen: () => void;
      onClose: () => void;
      cancelRef: React.RefObject<HTMLButtonElement | null>;
    };
  },
  person?: Person,
  product?: Product,
  source?: "person" | "product",
): FormProps["fields"] => {
  const { setEntityForm: setContractForm } = useContractStore.getState();

  // Fallbacks si pas de labels fournis
  const fallbackPersonLabel = person
    ? `${person.firstName} ${person.lastName} - née le ${dateFrench(
        person.birthDate,
      )}`
    : "";
  const fallbackProductLabel = product
    ? `${product.productCode} - ${product.productName}`
    : "";

  const selectedPersonLabel = logic?.selectedPersonLabel ?? fallbackPersonLabel;
  const selectedProductLabel =
    logic?.selectedProductLabel ?? fallbackProductLabel;

  return [
    // -- 📄 CONTRAT --
    {
      id: "contractNumber",
      label: "Numéro de contrat",
      placeholder: "Numéro de contrat",
      value: entityForm.contractNumber,
      disabled: true,
      group: "📄 Contrat",
    },
    {
      id: "contractLabel",
      label: "Libellé de contrat",
      placeholder: "Libellé de contrat",
      value: entityForm.contractLabel,
      disabled: true,
      group: "📄 Contrat",
    },
    {
      id: "contractType",
      label: "Type de contrat",
      type: "radio",
      value: entityForm.contractType,
      items: Object.values(contractType),
      onChangeRadio: (val: string) =>
        setContractForm((prev) => ({ ...prev, contractType: val })),
      group: "📄 Contrat",
    },
    {
      id: "status",
      label: "Statut du contrat",
      type: "radio",
      value: entityForm.status,
      items: Object.values(contractStatus),
      onChangeRadio: (val: string) =>
        setContractForm((prev) => ({ ...prev, status: val })),
      group: "📄 Contrat",
    },

    // ✅ Bloc corrigé pour les dates
    {
      id: "dateSign",
      label: "Date de signature",
      placeholder: "Date de signature",
      value:
        entityForm.dateSign instanceof Date
          ? entityForm.dateSign.toISOString().slice(0, 16)
          : convertToDatetimeLocalFormat(entityForm.dateSign),
      type: "datetime-local",
      group: "📄 Contrat",
    },
    {
      id: "dateEffect",
      label: "Date d'effet",
      value:
        entityForm.dateEffect instanceof Date
          ? entityForm.dateEffect.toISOString().slice(0, 16)
          : convertToDatetimeLocalFormat(entityForm.dateEffect),
      type: "datetime-local",
      group: "📄 Contrat",
    },
    {
      id: "dateMaturity",
      label: "Date d'échéance",
      value:
        entityForm.dateMaturity instanceof Date
          ? entityForm.dateMaturity.toISOString().slice(0, 16)
          : entityForm.dateMaturity,
      type: "datetime-local",
      group: "📄 Contrat",
    },

    {
      id: "currency",
      label: "Devise",
      type: "react",
      value: (
        <CurrencyMenu
          value={entityForm.currency}
          onChange={(code) =>
            setContractForm((prev) => ({ ...prev, currency: code }))
          }
        />
      ),
      group: "📄 Contrat",
    },

    // -- 🏠 ADRESSES --
    {
      id: "postalAddress",
      label: "Adresse postale",
      type:
        action === Action.CreateFrom && person?.postalAddress
          ? "text"
          : "addressGeoJSON",
      value:
        action === Action.CreateFrom
          ? parseAddressLabel(entityForm.postalAddress || person?.postalAddress)
          : entityForm.postalAddress,
    },
    {
      id: "taxAddress",
      label: "Adresse fiscale",
      type:
        action === Action.CreateFrom && person?.taxAddress
          ? "text"
          : "addressGeoJSON",
      value:
        action === Action.CreateFrom
          ? parseAddressLabel(entityForm.taxAddress || person?.taxAddress)
          : entityForm.taxAddress,
    },

    // -- 🔗 LIENS --
    {
      id: "productId",
      label: "Produit",
      type:
        action === Action.CreateFrom && source === "product"
          ? "text"
          : "typeahead",
      disabled: action === Action.CreateFrom && source === "product",
      placeholder: "Choisir le produit",
      value: selectedProductLabel,
      apiEndpoint: `${baseLife.baseURL}${ENDPOINTS.PRODUCTS}`,
      onSelectTypeahead: (item: Product) => {
        if (!item) return;

        // 🔹 Sélection standard
        handleSelectTypeahead(item, "Product", setContractForm);

        // 🔹 Génération automatique numéro + libellé
        const nextNumber = `${item.productCode}-${String(
          (item.contractCount ?? 0) + 1,
        ).padStart(5, "0")}`;

        setContractForm((prev) => ({
          ...prev,
          productId: item.id,
          product: item,
          contractLabel: item.productName,
          contractNumber: nextNumber,
        }));
      },
      renderTypeahead: (item: Product) => (
        <RenderTypeahead
          item={item}
          label="Produit"
          fields={`${item.productCode} - ${item.productName}`}
        />
      ),
      selectedItem: selectedProductLabel,
      action,
      group: "🔗 Liens",
    },

    {
      id: "personId",
      label: "Personne",
      type:
        action === Action.CreateFrom && source === "person"
          ? "text"
          : "typeahead",
      disabled: action === Action.CreateFrom && source === "person",
      placeholder: "Choisir la personne",
      value: selectedPersonLabel,
      apiEndpoint: `${baseLife.baseURL}${ENDPOINTS.PERSONS}`,
      onSelectTypeahead: (item: Person) => {
        if (!item) return;

        // 🔹 Sélection standard
        handleSelectTypeahead(item, "Person", setContractForm);

        // 🔹 Copie automatique des adresses du client
        setContractForm((prev) => ({
          ...prev,
          personId: item.id,
          person: item,
          postalAddress: item.postalAddress || "",
          taxAddress: item.taxAddress || "",
        }));
      },
      renderTypeahead: (item: Person) => {
        const city = getCityLabelFromGeoJSON(item.birthCity);
        const birth = dateFrench(item.birthDate);
        return (
          <RenderTypeahead
            item={item}
            label="Personne"
            fields={`${item.firstName} ${item.lastName} — née à ${city} le ${birth}`}
          />
        );
      },
      selectedItem: selectedPersonLabel,
      action,
      group: "🔗 Liens",
    },

    // -- 👤 ASSURÉS --
    {
      id: "insuredPersonIds",
      label: "Assurés",
      type: "typeahead-multi",
      value: entityForm.insuredPersonIds,
      group: "👤 Assurés",
    },
    {
      id: "compartments",
      label: "Compartiments",
      type: "react",
      value: (
        <CompartmentsEditor
          contractId={useContractStore.getState().entity.id || 0}
          compartments={
            entityForm.compartments as unknown as Parameters<
              typeof CompartmentsEditor
            >[0]["compartments"]
          }
          setCompartments={(next) => {
            const current = entityForm.compartments as unknown as Parameters<
              typeof CompartmentsEditor
            >[0]["compartments"];
            const compute = typeof next === "function" ? next(current) : next;
            useContractStore.getState().setEntityForm({
              ...entityForm,
              compartments: compute as typeof entityForm.compartments,
            });
          }}
        />
      ),
      group: "📄 Compartiments",
    },

    // -- ⚙️ OPTIONS --
    {
      id: "options",
      label: "Options du contrat",
      type: "options-editor",
      value: entityForm.options,
      group: "⚙️ Options",
    },

    // -- 📄 DOCUMENTS --
    {
      id: "documents",
      label: "Documents",
      type: "documents-uploader",
      value: entityForm.documents,
      group: "📄 Documents",
    },

    // -- 📝 SUIVI --
    {
      id: "advisorComment",
      label: "Commentaire conseiller",
      type: "textarea",
      value: entityForm.advisorComment,
      group: "📝 Suivi",
    },
    {
      id: "hasAlert",
      label: "Alerte",
      type: "checkbox",
      value: entityForm.hasAlert,
      group: "📝 Suivi",
    },
  ];
};
