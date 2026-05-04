import {
  Alert,
  AlertIcon,
  Button,
  HStack,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StoreApi, UseBoundStore } from "zustand";
import CardContainer from "./Basic/CardContainer";
import CardSkeleton from "./Basic/CardSkeleton";
import { capitalizeFirstLetter } from "../../../common/functions/functions";
import { hasId, notifyAction } from "../../functions/functions";
import useInfiniteEntities from "../../hooks/useInfiniteEntities";
import useEntityDelete from "../../hooks/useEntityDelete";
import useEntityPatch from "../../hooks/useEntityPatch";
import { BaseAPI } from "../../services/constants";
import { EntityStore } from "../../storeEntity";
import useQueryStore from "../../storeQuery";
import EntityCard from "./EntityCard";
import LockDialog from "./Basic/LockDialog";
import { useBlueMode } from "../../context/BlueModeContext";
import { useUnsavedChanges } from "../../context/UnsavedChangesContext";

export type ActionButton<T> = {
  label: string | ((entity: T) => string);
  color?: string | ((entity: T) => string);
  icon?: React.ReactNode | ((entity: T) => React.ReactNode);
  tooltip?: string | ((entity: T) => string);
  onClick?: (entity: T) => void;
  variant?: string;
  isDisabled?: (entity: T) => boolean;
};

interface EntityGridProps<T, U> {
  path: BaseAPI;
  endpoint: string;
  cacheKey: string[];
  entityLabel: string;
  store: UseBoundStore<StoreApi<EntityStore<T, U>>>;
  actionButtons?: ActionButton<T>[];
  renderAdditionalInfo?: (entity: T) => React.ReactNode;
  customLabel?: string | ((entity: T) => string);
  additionalLabel?: string;
  highlightValue?: (entity: T) => React.ReactNode;
}

const EntityGrid = <T extends { id: number; locked: boolean }, U>({
  path,
  endpoint,
  cacheKey,
  entityLabel,
  store,
  actionButtons,
  renderAdditionalInfo,
  customLabel,
  additionalLabel,
  highlightValue,
}: EntityGridProps<T, U>) => {
  const navigate = useNavigate();
  const searchText = useQueryStore((s) => s.query.searchText);
  const setEndpoint = useQueryStore((s) => s.setEndpoint);
const initialForm = store((s) => s.initialForm);
const setEntityForm = store((s) => s.setEntityForm);
const resetEntityForm = store((s) => s.resetEntityForm);


  const {
    data,
    error,
    isLoading,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  } = useInfiniteEntities<T>({
    cacheKey,
    endpoint: `${endpoint}?Search=${encodeURIComponent(searchText ?? "")}`,
  });

  const entityDelete = useEntityDelete(path, endpoint, cacheKey, () => {});
  const handleDelete = (id: number) => {
    entityDelete.mutate(id);
    notifyAction(`🎄 Suppression ${entityLabel} id ${id}`);
  };

  const { mode } = useBlueMode();
  const blueModeBg = "#244483";
  const blueModeText = "#bfe6ff";

  const totalCount = data?.pages[0]?.totalCount || 0;
  const items = data?.pages;

  const skeletons = [1, 2, 3, 4, 5, 6];

  // 🔐 Lock state
  const [lockDialogOpen, setLockDialogOpen] = useState(false);
  const [entityToLock, setEntityToLock] = useState<T | null>(null);
  const [lockAction, setLockAction] = useState<"verrouiller" | "déverrouiller">(
    "verrouiller"
  );

  const { mutateAsync: patchLocked } = useEntityPatch<T, boolean>(
    entityToLock?.id ?? 0,
    path,
    endpoint,
    "locked",
    cacheKey,
    () => notifyAction("🔐 Verrouillage mis à jour")
  );

  const handleLockClick = (entity: T) => {
    setEntityToLock(entity);
    setLockAction(entity.locked ? "déverrouiller" : "verrouiller");
    setLockDialogOpen(true);
  };

  const handleLockConfirm = async () => {
    if (!entityToLock) return;
    const newLockedValue = !entityToLock.locked;
    await patchLocked(newLockedValue);
    setLockDialogOpen(false);
  };

  const { setHasUnsavedChanges } = useUnsavedChanges();

  useEffect(() => {
    // Liste -> pas d'édition en cours
    setHasUnsavedChanges(false);
  }, [setHasUnsavedChanges]);

  useEffect(() => {
    setEndpoint(endpoint);
  }, [endpoint, setEndpoint]);

  return (
    <>
      {isLoading && (
        <Alert status="info">
          <AlertIcon />
          Chargement / recherche des {entityLabel}s
        </Alert>
      )}
      {error && <Text color="red.500">{error.message}</Text>}

      <HStack alignItems="center" width="100%">
        <Button
          my={4}
          onClick={() => {
            setEntityForm(initialForm);
            resetEntityForm();
            navigate(`/${endpoint.replace(/^\/+/g, "")}/create`);
          }}
          maxWidth="360px"
          textAlign="center"
          whiteSpace="normal"
          px={6}
          py={3}
          h="50px"
          fontSize="lg"
        >
          Créer {capitalizeFirstLetter(entityLabel)}
        </Button>

        <Alert
          status="info"
          borderRadius="md"
          px={6}
          fontSize="lg"
          fontWeight="bold"
          display="flex"
          alignItems="center"
          h="50px"
          flex="1"
          bg={mode === "blue" ? blueModeBg : undefined}
          color={mode === "blue" ? blueModeText : undefined}
        >
          <AlertIcon boxSize="20px" mr={2} />
          {Number(totalCount).toLocaleString()} {entityLabel}s
          {additionalLabel && ` (${additionalLabel})`}
        </Alert>
      </HStack>

      <SimpleGrid minChildWidth="380px" spacing={4}>
        {isLoading &&
          skeletons.map((skeleton) => (
            <CardContainer key={skeleton}>
              <CardSkeleton />
            </CardContainer>
          ))}
        {items?.map((page, index) => (
          <React.Fragment key={index}>
            {page?.items?.map((entity: T) =>
              hasId(entity) ? (
                <CardContainer key={entity.id}>
                  <EntityCard
                    entity={entity}
                    store={store}
                    endpoint={endpoint}
                    onDelete={() => handleDelete(entity.id)}
                    actionButtons={actionButtons}
                    additionalInfo={
                      renderAdditionalInfo ? renderAdditionalInfo(entity) : null
                    }
                    customLabel={
                      typeof customLabel === "function"
                        ? customLabel(entity)
                        : customLabel
                    }
                    onLockClick={handleLockClick}
                    isLockDialogOpen={
                      lockDialogOpen && entityToLock?.id === entity.id
                    }
                    lockAction={lockAction}
                    onLockConfirm={handleLockConfirm}
                    onLockDialogClose={() => setLockDialogOpen(false)}
                    entityName={entityLabel}
                    highlightValue={highlightValue}
                  />
                </CardContainer>
              ) : null
            )}
          </React.Fragment>
        ))}
        {hasNextPage && (
          <Button onClick={() => fetchNextPage()}>
            {isFetchingNextPage
              ? "En cours ..."
              : `Charger plus de ${entityLabel}s`}
          </Button>
        )}
      </SimpleGrid>

      <LockDialog
        isOpen={lockDialogOpen}
        onClose={() => setLockDialogOpen(false)}
        onConfirm={handleLockConfirm}
        lockAction={lockAction}
        entityName={entityLabel}
      />
    </>
  );
};

export default EntityGrid;
