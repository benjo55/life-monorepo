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
import { ReactNode, memo, useCallback, useMemo, useRef, useState } from "react";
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

type EntityColumn<T> = {
  header: string;
  accessorKey: string;
  cell?: (context: { row: { original: T } }) => ReactNode;
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

type EntityListRowProps<T extends { id: number }> = {
  entity: T;
  columns: EntityColumn<T>[];
  onNavigate: (entity: T, actionType: "update" | "details") => void;
  onDelete: (id: number) => void;
  canEdit?: boolean;
  canDelete?: boolean;
};

const EntityListRowComponent = <T extends { id: number }>({
  entity,
  columns,
  onNavigate,
  onDelete,
  canEdit = true,
  canDelete = true,
}: EntityListRowProps<T>) => (
  <Tr>
    {columns.map((col) => (
      <Td key={`${entity.id}-${col.accessorKey}`}>
        {col.cell
          ? col.cell({ row: { original: entity } })
          : String((entity as Record<string, unknown>)[col.accessorKey] ?? "")}
      </Td>
    ))}
    <Td>
      <HStack>
        <Tooltip label="Détails" bg="blue.600">
          <Button size="sm" onClick={() => onNavigate(entity, "details")}>
            <BiDetail size="20px" />
          </Button>
        </Tooltip>
        <Tooltip label="Modifier" bg="yellow.600">
          <Button
            size="sm"
            isDisabled={!canEdit}
            onClick={() => onNavigate(entity, "update")}
          >
            <MdSystemUpdateAlt size="20px" />
          </Button>
        </Tooltip>
        <Tooltip label="Supprimer" bg="red.600">
          <Button
            size="sm"
            isDisabled={!canDelete}
            onClick={() => onDelete(entity.id)}
          >
            <MdDeleteForever size="20px" />
          </Button>
        </Tooltip>
      </HStack>
    </Td>
  </Tr>
);

const EntityListRow = memo(
  EntityListRowComponent,
) as typeof EntityListRowComponent;

interface EntityListProps<T, U> {
  path: BaseAPI;
  endpoint: string;
  cacheKey: string[];
  entityLabel: string;
  store: UseBoundStore<StoreApi<EntityStore<T, U>>>;
  columns: EntityColumn<T>[];
  canEdit?: boolean;
  canDelete?: boolean;
}

const EntityList = <T extends { id: number }, U>({
  path,
  endpoint,
  cacheKey,
  entityLabel,
  store,
  columns,
  canEdit = true,
  canDelete = true,
}: EntityListProps<T, U>) => {
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { data, error, isLoading, fetchNextPage, hasNextPage } =
    useInfiniteEntities<T>({ cacheKey, endpoint });
  const entityDelete = useEntityDelete(path, endpoint, cacheKey, () => {});
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [columnFilters, setColumnFilters] = useState<{ [key: string]: string }>(
    {},
  );
  const [entityToDelete, setEntityToDelete] = useState<number | null>(null);

  const setEntity = store((s) => s.setEntity);
  const setEntityForm = store((s) => s.setEntityForm);
  const setEntityId = store((s) => s.setEntityId);

  const handleNavigation = useCallback(
    (entity: T, actionType: "update" | "details") => {
      setEntityId(actionType === "update" ? entity.id : 0);
      setEntity(entity);
      setEntityForm({ ...(entity as unknown as Partial<U>) });
      navigate(`/${endpoint}/${entity.id}`);
    },
    [endpoint, navigate, setEntity, setEntityForm, setEntityId],
  );

  const handleDelete = useCallback(
    (id: number) => {
      setEntityToDelete(id);
      onOpen();
    },
    [onOpen],
  );

  const confirmDelete = useCallback(() => {
    if (entityToDelete !== null) {
      entityDelete.mutate(entityToDelete);
      notifyAction(`🗑️ Suppression ${entityLabel} id ${entityToDelete}`);
      setEntityToDelete(null);
    }
    onClose();
  }, [entityDelete, entityLabel, entityToDelete, onClose]);

  const handleLoadMore = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  const handleItemsPerPageChange = useCallback((value: string) => {
    setItemsPerPage(Number(value));
  }, []);

  const handleColumnFilterChange = useCallback(
    (accessorKey: string, value: string) => {
      setColumnFilters((prev) => ({
        ...prev,
        [accessorKey]: value,
      }));
    },
    [],
  );

  const filteredData = useMemo(
    () =>
      data?.pages
        .flatMap((page) => page.items)
        .filter((entity) =>
          columns.every((col) => {
            const filterValue = columnFilters[col.accessorKey] || "";
            const entityRecord = entity as Record<string, unknown>;
            const entityValue = String(
              entityRecord[col.accessorKey] ?? "",
            ).toLowerCase();
            return entityValue.includes(filterValue.toLowerCase());
          }),
        ) ?? [],
    [columnFilters, columns, data?.pages],
  );

  const visibleItems = useMemo(
    () => filteredData.slice(0, itemsPerPage),
    [filteredData, itemsPerPage],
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
              {columns.map((col) => (
                <Th key={col.accessorKey}>{col.header}</Th>
              ))}
              <Th>Actions</Th>
            </Tr>
            <Tr>
              {columns.map((col) => (
                <Td key={`${col.accessorKey}-filter`}>
                  <Input
                    placeholder={`Filtrer ${col.header}`}
                    value={columnFilters[col.accessorKey] || ""}
                    onChange={(e) =>
                      handleColumnFilterChange(col.accessorKey, e.target.value)
                    }
                  />
                </Td>
              ))}
              <Td></Td>
            </Tr>
          </Thead>
          <Tbody>
            {visibleItems.map((entity) => (
              <EntityListRow
                key={entity.id}
                entity={entity}
                columns={columns}
                onNavigate={handleNavigation}
                onDelete={handleDelete}
                canEdit={canEdit}
                canDelete={canDelete}
              />
            ))}
          </Tbody>
          <Tfoot>
            <Tr>
              <Td colSpan={columns.length + 1} textAlign="center">
                <HStack justifyContent="space-between">
                  <Button onClick={handleLoadMore} isDisabled={!hasNextPage}>
                    Charger plus
                  </Button>
                  <Select
                    value={itemsPerPage}
                    onChange={(e) => handleItemsPerPageChange(e.target.value)}
                    width="120px"
                  >
                    {PAGE_SIZE_OPTIONS.map((num) => (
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
