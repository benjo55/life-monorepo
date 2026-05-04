import {
  Button,
  Grid,
  GridItem,
  HStack,
  Icon,
  Popover,
  PopoverArrow,
  PopoverBody,
  PopoverCloseButton,
  PopoverContent,
  PopoverHeader,
  PopoverTrigger,
  Select,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useState } from "react";
import { FaFileAlt } from "react-icons/fa";
import { IoIosCreate } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import ItemsNumber from "../Commons/Basic/ItemsNumber";
import { dataContractForm } from "../../datas/dataContracts";
import { PersonForm } from "../../datas/dataPersons";
import Contract from "../../entities/Contract";
import { roles } from "../../entities/enums/roles";
import { status } from "../../entities/enums/status";
import Person from "../../entities/Person";
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";
import {
  Action,
  baseLife,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import { useContractStore, usePersonStore } from "../../storeEntity";
import useQueryStore from "../../storeQuery";
import EntityGrid, { ActionButton } from "../Commons/EntityGrid";
import EntityList from "../Commons/EntityList";
import IconSexe from "../Commons/IconSexe";
import { dateFrench } from "../../../common/functions/functions";
import { getCityLabelFromGeoJSON } from "../../functions/functions";

const Persons = () => {
  usePreservedQueryReset();
  const [selectedRole, setSelectedRole] = useState<string | undefined>();
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>();
  const navigate = useNavigate();
  const { setEntityId, setEntity, setEntityForm } = useContractStore();
  const { query, setFilters } = useQueryStore();
  const [isGridView, setIsGridView] = useState(true);

  const actionButtons: ActionButton<Person>[] = [
    {
      label: () => "Créer un contrat",
      color: "blue.600",
      icon: <IoIosCreate size={"32px"} />,
      onClick: (person: Person) => {
        console.log("📤 [Persons] Création contrat depuis :", person);

        // Fusionne avec l'état initial mais conserve les valeurs
        setEntityForm((prev) => ({
          ...dataContractForm,
          ...prev,
          personId: person.id,
        }));

        navigate("/contracts/create", {
          state: {
            action: Action.CreateFrom,
            source: "person",
            personId: person.id,
            personLabel: `${person.firstName} ${
              person.lastName
            } - naissance le ${dateFrench(
              person.birthDate
            )} à ${getCityLabelFromGeoJSON(person.birthCity)}`,
            // Objet minimal garanti avec id
            person: {
              ...person,
              id: person.id,
            },
          },
        });
      },
    },
  ];

  const renderContractsInfo = (person: Person, isGridView: boolean) => {
    const handleNavigation = (contract: Contract) => {
      setEntityId(0);
      setEntity(contract);
      navigate(`/contracts/${contract.id}`);
    };

    return (
      <>
        {isGridView && (
          <>
            <IconSexe sexe={person.sex} />
            <ItemsNumber itemsNumber={person.contracts.length} />
          </>
        )}

        {person.contracts.length > 0 ? (
          <Popover trigger="hover" placement="bottom-start">
            <PopoverTrigger>
              <Text
                as="span"
                color="blue.500"
                fontSize={"md"}
                fontWeight="bold"
                textDecoration="underline"
                cursor="pointer"
              >
                {person.contracts.length} contrat
                {person.contracts.length > 1 ? "s" : ""}
              </Text>
            </PopoverTrigger>
            <PopoverContent
              maxWidth="350px"
              maxHeight={person.contracts.length > 10 ? "300px" : "auto"}
              overflowY={person.contracts.length > 10 ? "auto" : "visible"}
              zIndex={"popover"}
              position={"relative"}
            >
              <PopoverArrow />
              <PopoverCloseButton />
              <PopoverHeader>Liste des contrats</PopoverHeader>
              <PopoverBody paddingRight="10px">
                <Grid
                  templateColumns={`repeat(${
                    person.contracts.length > 10 ? 2 : 1
                  }, 1fr)`}
                  gap={2}
                >
                  {person.contracts.map((contract, index) => (
                    <GridItem
                      key={index}
                      display="flex"
                      alignItems="center"
                      borderRadius="md"
                      transition="background-color 0.2s, transform 0.2s"
                      _hover={{
                        backgroundColor: "gray.100",
                        transform: "scale(1.02)",
                        boxShadow: "md",
                        cursor: "pointer",
                      }}
                    >
                      <Icon
                        as={FaFileAlt}
                        color="blue.500"
                        boxSize={4}
                        mr={2}
                      />
                      <Text
                        as="span"
                        color="teal.500"
                        textDecoration="underline"
                        onClick={() => handleNavigation(contract)}
                      >
                        {contract.contractNumber}
                      </Text>
                    </GridItem>
                  ))}
                </Grid>
              </PopoverBody>
            </PopoverContent>
          </Popover>
        ) : (
          <Text as="span" color="gray.500" fontSize="md" fontWeight="bold">
            Aucun contrat
          </Text>
        )}
      </>
    );
  };

  const handleFilterChange = (name: string, value: string | undefined) => {
    setFilters({ ...query.filters, [name]: value });
    if (name === "role") setSelectedRole(value);
    if (name === "status") setSelectedStatus(value);
  };

  const columns = [
    { header: "Nom", accessorKey: "lastName" },
    { header: "Prénom", accessorKey: "firstName" },
    { header: "Email", accessorKey: "email1" },
    { header: "Téléphone", accessorKey: "phoneNumber" },
    { header: "Rôle", accessorKey: "role" },
    { header: "Statut", accessorKey: "status" },
    {
      header: "Nombre de contrats",
      accessorKey: "contracts",
      cell: ({ row }: { row: { original: Person } }) =>
        row.original.contracts.length > 0
          ? renderContractsInfo(row.original, false)
          : "Aucun contrat",
    },
  ];

  return (
    <>
      <VStack spacing={4} align="start">
        <Button onClick={() => setIsGridView(!isGridView)}>
          {isGridView ? "Passer en mode Liste" : "Passer en mode Grille"}
        </Button>
        <HStack spacing={4}>
          <VStack align="start">
            <Select
              placeholder="Sélectionner un rôle"
              onChange={(e) => handleFilterChange("role", e.target.value)}
            >
              {Object.entries(roles).map(([key, label]) => (
                <option key={key} value={label}>
                  {label}
                </option>
              ))}
            </Select>
            {selectedRole && (
              <Text color="blue.600">Rôle sélectionné : {selectedRole}</Text>
            )}
          </VStack>

          <VStack align="start">
            <Select
              placeholder="Sélectionner un statut"
              onChange={(e) => handleFilterChange("status", e.target.value)}
            >
              {Object.entries(status).map(([key, label]) => (
                <option key={key} value={label}>
                  {label}
                </option>
              ))}
            </Select>
            {selectedStatus && (
              <Text color="blue.600">
                Statut sélectionné : {selectedStatus}
              </Text>
            )}
          </VStack>
        </HStack>
      </VStack>

      {isGridView ? (
        <EntityGrid<Person, PersonForm>
          path={baseLife}
          // endpoint={EXTENDED_ENDPOINTS.PERSONS_LIGHT}
          endpoint={ENDPOINTS.PERSONS}
          cacheKey={CACHE_KEYS.PERSONS}
          entityLabel="personne"
          store={usePersonStore}
          actionButtons={actionButtons}
          renderAdditionalInfo={(person) => renderContractsInfo(person, true)}
        />
      ) : (
        <EntityList<Person, PersonForm>
          path={baseLife}
          // endpoint={EXTENDED_ENDPOINTS.PERSONS_LIGHT}
          endpoint={ENDPOINTS.PERSONS}
          cacheKey={CACHE_KEYS.PERSONS}
          entityLabel="personne"
          store={usePersonStore}
          columns={columns}
        />
      )}
    </>
  );
};

export default Persons;
