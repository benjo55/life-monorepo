import { Badge, Button, Link, Text, Tooltip } from "@chakra-ui/react";
import { useMemo } from "react";
import { MdSystemUpdateAlt } from "react-icons/md";
import { Link as ReactRouterLink, useNavigate } from "react-router-dom";
import { BeneficiaryClausePerson } from "../../entities/BeneficiaryClausePerson";
import Contract from "../../entities/Contract";
import Person from "../../entities/Person";
import { formatEuro } from "../../functions/functions";
import useEntity from "../../hooks/useEntity";
import { CACHE_KEY_SINGLE, ENDPOINTS } from "../../services/constants";
import { useBeneficiaryClauseStore, usePersonStore } from "../../storeEntity";
import PremiumTable, {
  PremiumTableColumn,
} from "../Commons/Basic/PremiumTable";

type BeneficiaryDisplayRow = {
  beneficiary: BeneficiaryClausePerson;
  person?: Person;
  percentage: number;
  latentShare: number | null;
};

const BeneficiaryClausePersons = () => {
  const { entity, entityForm } = useBeneficiaryClauseStore();
  const {
    setEntityId: setPersonId,
    setEntity: setPerson,
    setEntityForm: setPersonForm,
  } = usePersonStore();

  const navigate = useNavigate();

  const contractId = entity?.contractId ?? entityForm?.contractId ?? 0;
  const { data: contract } = useEntity<Contract>({
    endpoint: ENDPOINTS.CONTRACTS,
    queryKey: CACHE_KEY_SINGLE.CONTRACT,
    id: contractId,
    enabled: contractId > 0,
  });

  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const displayedBeneficiaries = useMemo<BeneficiaryClausePerson[]>(() => {
    const rawBeneficiaries = Array.isArray(entity?.beneficiaries)
      ? entity.beneficiaries
      : [];

    const enriched = rawBeneficiaries.map((b) => {
      const withPerson = Array.isArray(entityForm?.beneficiaries)
        ? entityForm.beneficiaries.find((eb) => eb.personId === b.personId)
        : undefined;
      return { ...b, person: withPerson?.person ?? b.person };
    });

    return enriched;
  }, [entity?.beneficiaries, entityForm?.beneficiaries]);

  const handleUpdate = (person: Person) => {
    setPersonId(person.id);
    setPerson(person);
    setPersonForm({
      ...person,
    });
    navigate(`/persons/${person.id}`);
  };

  const contractCurrentValue = contract?.currentValue ?? null;

  const rows = useMemo<BeneficiaryDisplayRow[]>(() => {
    return displayedBeneficiaries.map((beneficiary) => {
      const percentage = Number(beneficiary.percentage || 0);
      const latentShare =
        contractCurrentValue !== null
          ? (contractCurrentValue * percentage) / 100
          : null;

      return {
        beneficiary,
        person: beneficiary.person,
        percentage,
        latentShare,
      };
    });
  }, [contractCurrentValue, displayedBeneficiaries]);

  const totalPercentage = useMemo(
    () => rows.reduce((sum, row) => sum + row.percentage, 0),
    [rows],
  );

  const totalLatentShare = useMemo(() => {
    if (contractCurrentValue === null) return null;
    return rows.reduce((sum, row) => sum + (row.latentShare ?? 0), 0);
  }, [contractCurrentValue, rows]);

  const columns = useMemo<PremiumTableColumn<BeneficiaryDisplayRow>[]>(
    () => [
      {
        key: "actions",
        header: "Actions",
        width: "70px",
        align: "center",
        render: (row) => (
          <Tooltip hasArrow label="Mettre a jour" bg="blue.600">
            <Button
              p={1}
              minW="32px"
              h="32px"
              onClick={() => row.person && handleUpdate(row.person)}
              isDisabled={!row.person}
            >
              <MdSystemUpdateAlt size="20px" />
            </Button>
          </Tooltip>
        ),
      },
      {
        key: "beneficiary",
        header: "Beneficiaire",
        render: (row) => {
          if (!row.person) {
            return <Text color="gray.500">Beneficiaire inconnu</Text>;
          }

          return (
            <Link
              as={ReactRouterLink}
              to={`/beneficiaryClauses/${row.beneficiary.clauseId}/${row.beneficiary.personId}`}
              color="blue.600"
              _hover={{ textDecoration: "underline", color: "blue.500" }}
              fontWeight="600"
            >
              {row.person.firstName} {row.person.lastName}
            </Link>
          );
        },
      },
      {
        key: "relation",
        header: "Lien",
        render: (row) => (
          <Text color="gray.600">
            {row.beneficiary.relationWithClause || "-"}
          </Text>
        ),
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
    ],
    [handleUpdate],
  );

  return (
    <PremiumTable
      title={`${rows.length} beneficiaire${rows.length > 1 ? "s" : ""}`}
      subtitle={
        contractCurrentValue === null
          ? "Base de calcul indisponible"
          : `Base de calcul contrat: ${formatEuro(contractCurrentValue)}`
      }
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.beneficiary.personId}
      emptyLabel="Aucun beneficiaire"
      summary={
        <>
          <Text fontWeight="700">
            Total repartition:{" "}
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

export default BeneficiaryClausePersons;
