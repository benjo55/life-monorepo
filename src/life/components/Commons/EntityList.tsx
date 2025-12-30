import {
  Alert,
  AlertIcon,
  Button,
  HStack,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tfoot,
  Tr,
  Select,
  Tooltip,
  useDisclosure,
  Input,
} from "@chakra-ui/react";
import { useRef, useState } from "react";
import { BiDetail } from "react-icons/bi";
import { MdDeleteForever, MdSystemUpdateAlt } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { StoreApi, UseBoundStore } from "zustand";
import ConfirmationDialog from "./Basic/ConfirmationDialog";
import CustomContainer from "./Basic/CustomContainer";
import { notifyAction } from "../../functions/functions";
import useInfiniteEntities from "../../hooks/useInfiniteEntities";
import useEntityDelete from "../../hooks/useEntityDelete";
import { BaseAPI } from "../../services/constants";
import { EntityStore } from "../../storeEntity";

interface EntityListProps<T, U> {
  path: BaseAPI;
  endpoint: string;
  cacheKey: string[];
  entityLabel: string;
  store: UseBoundStore<StoreApi<EntityStore<T, U>>>;
  columns: any[];
}

const EntityList = <T extends { id: number }, U>({
  path,
  endpoint,
  cacheKey,
  entityLabel,
  store,
  columns,
}: EntityListProps<T, U>) => {
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { data, error, isLoading, fetchNextPage, hasNextPage } =
    useInfiniteEntities<T>({ cacheKey, endpoint });
  const entityDelete = useEntityDelete(path, endpoint, cacheKey, () => {});
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [columnFilters, setColumnFilters] = useState<{ [key: string]: string }>(
    {}
  );
  const [entityToDelete, setEntityToDelete] = useState<number | null>(null);

  const { setEntity, setEntityForm, setEntityId } = store(
    ({ setEntity, entityForm, setEntityForm, setEntityId }) => ({
      setEntity,
      entityForm,
      setEntityForm,
      setEntityId,
    })
  );

  const handleNavigation = (entity: T, actionType: "update" | "details") => {
    setEntityId(actionType === "update" ? entity.id : 0);
    setEntity(entity);
    setEntityForm({ ...(entity as unknown as Partial<U>) });
    navigate(`/${endpoint}/${entity.id}`);
  };

  const handleDelete = (id: number) => {
    setEntityToDelete(id);
    onOpen();
  };

  const confirmDelete = () => {
    if (entityToDelete !== null) {
      entityDelete.mutate(entityToDelete);
      notifyAction(`🗑️ Suppression ${entityLabel} id ${entityToDelete}`);
      setEntityToDelete(null);
    }
    onClose();
  };

  const filteredData = data?.pages
    .flatMap((page) => page.items)
    .filter((entity) =>
      columns.every((col) => {
        const filterValue = columnFilters[col.accessorKey] || "";
        const entityValue = String(
          entity[col.accessorKey as keyof T] || ""
        ).toLowerCase();
        return entityValue.includes(filterValue.toLowerCase());
      })
    );

  return (
    <>
      {isLoading && (
        <Alert status="info">
          <AlertIcon />
          Chargement des {entityLabel}s...
        </Alert>
      )}
      {error && <Alert status="error">{error.message}</Alert>}
      <CustomContainer>
        <Table variant="striped">
          <Thead>
            <Tr>
              {columns.map((col, index) => (
                <Th key={index}>{col.header}</Th>
              ))}
              <Th>Actions</Th>
            </Tr>
            <Tr>
              {columns.map((col, index) => (
                <Td key={index}>
                  <Input
                    placeholder={`Filtrer ${col.header}`}
                    value={columnFilters[col.accessorKey] || ""}
                    onChange={(e) =>
                      setColumnFilters((prev) => ({
                        ...prev,
                        [col.accessorKey]: e.target.value,
                      }))
                    }
                  />
                </Td>
              ))}
              <Td></Td>
            </Tr>
          </Thead>
          <Tbody>
            {filteredData?.slice(0, itemsPerPage).map((entity) => (
              <Tr key={entity.id}>
                {columns.map((col, index) => (
                  <Td key={index}>
                    {col.cell
                      ? col.cell({ row: { original: entity } })
                      : entity[col.accessorKey as keyof T]}
                  </Td>
                ))}
                <Td>
                  <HStack>
                    <Tooltip label="Détails" bg="blue.600">
                      <Button
                        size="sm"
                        onClick={() => handleNavigation(entity, "details")}
                      >
                        <BiDetail size="20px" />
                      </Button>
                    </Tooltip>
                    <Tooltip label="Modifier" bg="yellow.600">
                      <Button
                        size="sm"
                        onClick={() => handleNavigation(entity, "update")}
                      >
                        <MdSystemUpdateAlt size="20px" />
                      </Button>
                    </Tooltip>
                    <Tooltip label="Supprimer" bg="red.600">
                      <Button size="sm" onClick={() => handleDelete(entity.id)}>
                        <MdDeleteForever size="20px" />
                      </Button>
                    </Tooltip>
                  </HStack>
                </Td>
              </Tr>
            ))}
          </Tbody>
          <Tfoot>
            <Tr>
              <Td colSpan={columns.length + 1} textAlign="center">
                <HStack justifyContent="space-between">
                  <Button
                    onClick={() => fetchNextPage()}
                    isDisabled={!hasNextPage}
                  >
                    Charger plus
                  </Button>
                  <Select
                    value={itemsPerPage}
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    width="120px"
                  >
                    {[10, 25, 50, 100].map((num) => (
                      <option key={num} value={num}>
                        {num} par page
                      </option>
                    ))}
                  </Select>
                </HStack>
              </Td>
            </Tr>
          </Tfoot>
        </Table>
      </CustomContainer>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isOpen}
        onClose={onClose}
        onConfirm={confirmDelete}
        cancelRef={cancelRef}
        title="Confirmation de suppression"
        body="Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
        confirmColorScheme="red"
      />
    </>
  );
};

export default EntityList;
