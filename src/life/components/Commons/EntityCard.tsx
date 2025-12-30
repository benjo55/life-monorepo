import {
  Box,
  Button,
  CardBody,
  HStack,
  Text,
  Tooltip,
  useDisclosure,
} from "@chakra-ui/react";
import React, { useRef } from "react";
import { BiDetail } from "react-icons/bi";
import {
  MdDeleteForever,
  MdSystemUpdateAlt,
  MdLock,
  MdLockOpen,
} from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import { StoreApi, UseBoundStore } from "zustand";
import { hasId } from "../../functions/functions";
import { EntityStore } from "../../storeEntity";
import ConfirmationDialog from "./Basic/ConfirmationDialog";
import RandomPhoto from "./Basic/RandomPhoto";
import { ActionButton } from "./EntityGrid";
import GlassCard from "./GlassCard";
import LockDialog from "./Basic/LockDialog";

interface EntityProps<T, U> {
  entity: T & { id: number };
  endpoint: string;
  onDelete: (id: number) => void;
  store: UseBoundStore<StoreApi<EntityStore<T, U>>>;
  actionButtons?: ActionButton<T>[];
  additionalInfo?: React.ReactNode;
  customLabel?: string | ((entity: T) => string);
  onLockClick?: (entity: T) => void;
  isLockDialogOpen?: boolean;
  lockAction?: "verrouiller" | "déverrouiller";
  onLockConfirm?: () => void;
  onLockDialogClose?: () => void;
  entityName?: string;
  highlightValue?: (entity: T) => React.ReactNode;
}

const EntityCard = <T, U>({
  entity,
  endpoint,
  onDelete,
  store,
  actionButtons,
  additionalInfo,
  customLabel,
  onLockClick,
  isLockDialogOpen,
  lockAction,
  onLockConfirm,
  onLockDialogClose,
  entityName,
  highlightValue,
}: EntityProps<T, U>) => {
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  const setEntity = store((s) => s.setEntity);
  const setEntityForm = store((s) => s.setEntityForm);
  const setEntityId = store((s) => s.setEntityId);

  const handleNavigation = (
    entity: T & { id: number },
    actionType: "update" | "details"
  ) => {
    setEntityId(actionType === "update" ? entity.id : 0);
    setEntity(entity);
    setEntityForm({ ...(entity as Partial<U>) });
    navigate(`/${endpoint}/${entity.id}`);
  };

  const confirmDelete = () => {
    onDelete(entity.id);
    onClose();
  };

  const defaultActionButtons: ActionButton<T>[] = [
    {
      label: (e: any) =>
        "locked" in e
          ? e.locked
            ? "Déverrouiller"
            : "Verrouiller"
          : "Non verrouillable",
      color: (e: any) =>
        "locked" in e ? (e.locked ? "red" : "white") : "white",
      icon: (e: any) =>
        "locked" in e ? (
          e.locked ? (
            <MdLock size={24} />
          ) : (
            <MdLockOpen size={24} />
          )
        ) : (
          <MdLock size={24} />
        ),
      onClick: (e: any) => {
        if ("locked" in e && onLockClick) {
          onLockClick(e);
        }
      },
      tooltip: (e: any) =>
        "locked" in e
          ? e.locked
            ? "Déverrouiller"
            : "Verrouiller"
          : "Verrou non disponible",
      isDisabled: (e: any) => !("locked" in e),
    },
    {
      label: "Mettre à jour",
      color: "white",
      icon: <MdSystemUpdateAlt size="24px" />,
      onClick: () => handleNavigation(entity, "update"),
    },
    {
      label: "Supprimer",
      color: "white",
      icon: <MdDeleteForever size="24px" />,
      onClick: onOpen,
    },
    {
      label: "Détails",
      color: "white",
      icon: <BiDetail size="24px" />,
      onClick: () => handleNavigation(entity, "details"),
    },
  ];

  const combinedActionButtons = actionButtons
    ? defaultActionButtons.concat(actionButtons)
    : defaultActionButtons;

  return hasId(entity) ? (
    <>
      <GlassCard
        sx={{
          bg: "rgba(255,255,255,0.19)",
          borderRadius: "2xl",
          boxShadow: "0 8px 32px 0 rgba(31,38,135,0.17)",
          backdropFilter: "blur(9px) saturate(140%)",
          border: "1px solid rgba(255,255,255,0.19)",
          transition: "box-shadow 0.2s, transform 0.2s",
          _hover: {
            boxShadow: "0 16px 40px 0 rgba(0,0,0,0.17)",
            transform: "scale(1.02)",
          },
        }}
        p={8}
        alignItems="center"
        maxW="lg"
        borderRadius="xl"
      >
        <Link to={`/${endpoint}/${entity.id}`}>
          <Box
            position="relative"
            w="100%"
            h="200px"
            borderTopRadius="xl"
            overflow="hidden"
          >
            <Box w="100%" h="100%" cursor="pointer">
              <RandomPhoto
                onClick={() => handleNavigation(entity, "details")}
              />
            </Box>

            {highlightValue && (
              <Box
                position="absolute"
                top={0}
                left={0}
                w="100%"
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                color="white"
                fontSize="2xl"
                fontWeight="bold"
                textShadow="0px 2px 6px rgba(0,0,0,0.8)"
              >
                {highlightValue(entity)}
              </Box>
            )}
          </Box>
        </Link>

        <CardBody>
          <HStack spacing={3} alignContent={"center"} wrap={"wrap"}>
            {combinedActionButtons.map(
              ({ label, icon, onClick, tooltip, color, isDisabled }, index) => {
                const resolvedTooltip =
                  typeof tooltip === "function"
                    ? tooltip(entity)
                    : tooltip ??
                      (typeof label === "function" ? label(entity) : label);

                return (
                  <Tooltip
                    key={index}
                    hasArrow
                    label={resolvedTooltip}
                    bg="blue.700"
                  >
                    <Button
                      size="md"
                      minW="36px"
                      h="36px"
                      p={0}
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      onClick={() => onClick?.(entity)}
                      isDisabled={
                        typeof isDisabled === "function"
                          ? isDisabled(entity)
                          : false
                      }
                      bg="blue.500"
                      _hover={{ bg: "blue.600" }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "100%",
                          height: "100%",
                          color:
                            typeof color === "function"
                              ? color(entity)
                              : color ?? "white",
                        }}
                      >
                        {typeof icon === "function" ? icon(entity) : icon}
                      </span>
                    </Button>
                  </Tooltip>
                );
              }
            )}
          </HStack>
          <Text
            _hover={{ color: "green.200", cursor: "pointer" }}
            onClick={() => handleNavigation(entity, "details")}
            color="grey.500"
            fontSize="xl"
            fontWeight="800"
            mt={4}
          >
            {typeof customLabel === "function"
              ? customLabel(entity)
              : customLabel ||
                Object.entries(entity)
                  .filter(([key]) => key !== "id")
                  .slice(0, 2)
                  .map(([, value]) => String(value))
                  .join(" ")}
          </Text>
          <HStack mt={4}>{additionalInfo}</HStack>
        </CardBody>
      </GlassCard>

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

      <LockDialog
        isOpen={!!isLockDialogOpen}
        onClose={onLockDialogClose ?? (() => {})}
        onConfirm={onLockConfirm ?? (() => {})}
        lockAction={lockAction ?? "verrouiller"}
        entityName={entityName || "objet"}
      />
    </>
  ) : null;
};

export default EntityCard;