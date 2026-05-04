import { ChevronDownIcon, ChevronUpIcon } from "@chakra-ui/icons";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Button,
  Divider,
  HStack,
  SimpleGrid,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { BsGrid1X2Fill } from "react-icons/bs";
import { HiClipboardDocumentList } from "react-icons/hi2";
import { useNavigate } from "react-router";
import CustomContainer from "./Basic/CustomContainer";
import DefinitionItem from "./Basic/DefinitionItem";
import HeaderContainer from "./Basic/HeaderContainer";
import { useDescriptionContext } from "../../context/DescriptionContext";
import useEntityDelete from "../../hooks/useEntityDelete";
import { BaseAPI } from "../../services/constants";
import { applyShowDescription } from "../../utils/helpers";
import DescriptionHeader from "./DescriptionHeader";
import EntityActions from "./EntityActions";
import { BaseEntity, FormProps } from "./interfaces";
import EntityHistoryCollapse from "../EntityHistory/EntityHistoryCollapse";

interface ReadOnlyEntityProps<T extends BaseEntity> {
  entity: T;
  fields: FormProps;
  cacheKey: string[];
  path: BaseAPI;
  endpoint: string;
  onDeleteCallback: () => void;
  onUpdateCallback?: (entity: T) => void;
  customActions?: { label: string; action: () => void }[];
  customLabel?: string;
  isUpdateDisabled?: boolean; // 🆕 Nouveau prop pour désactiver Mettre à jour
  entityName: string; // 🆕 Nouveau prop pour le nom de l'entité
}

const ReadOnlyEntity = <T extends BaseEntity>({
  entity,
  fields: { fields },
  cacheKey,
  path,
  endpoint,
  onDeleteCallback,
  onUpdateCallback,
  customActions = [],
  customLabel,
  isUpdateDisabled = false, // 🆕 Nouveau prop pour désactiver Mettre à jour
  entityName, // 🆕 Nouveau prop pour le nom de l'entité
}: ReadOnlyEntityProps<T>) => {
  // Par défaut : mode regroupé + tous les accordéons repliés
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);
  const [showAccordions, setShowAccordions] = useState<boolean>(false);

  const [localFields, setLocalFields] = useState(fields);

  const { showDescriptions } = useDescriptionContext();
  const navigate = useNavigate();
  const entityDelete = useEntityDelete<T>(
    path,
    endpoint,
    cacheKey,
    onDeleteCallback
  );

  useEffect(() => {
    setLocalFields(applyShowDescription(fields, showDescriptions));
  }, [fields, showDescriptions]);

  const toggleAllDescriptions = () => {
    const shouldEnable = !localFields.every((f) => f.showDescriptions);
    setLocalFields((prev) =>
      prev.map((f) => ({ ...f, showDescriptions: shouldEnable }))
    );
  };

  const handleNavigation = (target: string) => navigate(`/${target}`);
  const handleClickUpdate = () => onUpdateCallback?.(entity);
  const handleClickDelete = () => {
    entityDelete.mutate(entity.id);
    handleNavigation(endpoint);
  };

  const getHeading = () => {
    const headingParts = Object.entries(entity)
      .filter(([key]) => key !== "id")
      .slice(0, 2)
      .map(([, value]) => String(value));

    return headingParts.length > 0
      ? headingParts.join(" ")
      : "Détails de l'entité";
  };

  const hasGroups = localFields.some((field) => field.group);
  const groupedFields = localFields.reduce((groups, field) => {
    const group = field.group || "🔑 Autres";
    if (!groups[group]) groups[group] = [];
    groups[group].push(field);
    return groups;
  }, {} as Record<string, typeof fields>);

  const sortedGroupedFields = Object.fromEntries(
    Object.entries(groupedFields).sort(([a], [b]) =>
      a.slice(2).localeCompare(b.slice(2))
    )
  );

  const handleToggleAll = () => {
    if (openIndexes?.length === Object.keys(groupedFields).length) {
      setOpenIndexes([]);
    } else {
      setOpenIndexes(Object.keys(groupedFields).map((_, index) => index));
    }
  };

  const toggleViewMode = () => {
    setShowAccordions((prev) => !prev);
  };

  const bgBox = useColorModeValue("card.light", "card.dark");
  const borderBox = useColorModeValue("gray.200", "gray.700");
  const shadowBox = useColorModeValue("xl", "dark-lg");

  const buttonBg = useColorModeValue("gray.300", "gray.700");
  const buttonColor = useColorModeValue("gray.800", "gray.200");
  const buttonHoverBg = useColorModeValue("gray.200", "gray.700");

  const accordionTitleColor = useColorModeValue("gray.700", "gray.300");
  const accordionTitleBg = useColorModeValue("gray.100", "gray.800");
  const accordionTitleHoverBg = useColorModeValue("gray.200", "gray.700");

  const columns = showAccordions ? 1 : fields.length > 10 ? 2 : 1;

  return (
    <Box
      p={4}
      bg={bgBox}
      borderColor={borderBox}
      borderWidth="1px"
      borderRadius="2xl"
      boxShadow={shadowBox}
    >
      <HeaderContainer heading={customLabel ?? getHeading()} />
      <VStack align="stretch" spacing={4}>
        <HStack justify="space-between">
          {hasGroups && (
            <>
              <Button
                onClick={toggleViewMode}
                bg={buttonBg}
                color={buttonColor}
                _hover={{ bg: buttonHoverBg }}
              >
                {showAccordions ? (
                  <>
                    <HiClipboardDocumentList />
                    <Box as="span" ml={2}>
                      Affichage simple
                    </Box>
                  </>
                ) : (
                  <>
                    <BsGrid1X2Fill />
                    <Box as="span" ml={2}>
                      Affichage regroupé
                    </Box>
                  </>
                )}
              </Button>
              {showAccordions && (
                <Button
                  onClick={handleToggleAll}
                  bg={buttonBg}
                  color={buttonColor}
                  _hover={{ bg: buttonHoverBg }}
                >
                  {openIndexes?.length === Object.keys(groupedFields).length ? (
                    <>
                      <ChevronUpIcon mr={2} /> Tout replier
                    </>
                  ) : (
                    <>
                      <ChevronDownIcon mr={2} /> Tout déplier
                    </>
                  )}
                </Button>
              )}
            </>
          )}
          <DescriptionHeader
            fields={localFields}
            toggleAll={toggleAllDescriptions}
          />
        </HStack>
        {!hasGroups || !showAccordions ? (
          <SimpleGrid
            columns={columns === 2 ? 3 : 1}
            spacingX={2}
            spacingY={0}
            alignItems="stretch"
            gridTemplateColumns={columns === 2 ? "1fr 3px 1fr" : "1fr"}
          >
            <Box>
              {localFields
                .slice(0, Math.ceil(fields.length / 2))
                .map((field, index) => (
                  <DefinitionItem
                    key={index}
                    type={field.type}
                    libelle={field.label}
                    value={field.value}
                    link={field.link}
                    onBeforeNavigate={field.onBeforeNavigate}
                    description={
                      field.showDescriptions ? field.description : undefined
                    }
                  />
                ))}
            </Box>
            {columns === 2 && (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="stretch"
                minWidth="3px"
                maxWidth="3px"
              >
                <Divider
                  orientation="vertical"
                  height="100%"
                  borderColor="gray.400"
                  width="1px"
                />
              </Box>
            )}
            <Box>
              {localFields
                .slice(Math.ceil(fields.length / 2))
                .map((field, index) => (
                  <DefinitionItem
                    key={index}
                    type={field.type}
                    libelle={field.label}
                    value={field.value}
                    link={field.link}
                    onBeforeNavigate={field.onBeforeNavigate}
                    description={
                      field.showDescriptions ? field.description : undefined
                    }
                  />
                ))}
            </Box>
          </SimpleGrid>
        ) : (
          <Accordion
            allowMultiple
            index={openIndexes.length > 0 ? openIndexes : undefined}
            onChange={(indexes) =>
              setOpenIndexes(Array.isArray(indexes) ? indexes : [])
            }
          >
            {Object.entries(sortedGroupedFields).map(
              ([groupName, groupFields]) => (
                <AccordionItem key={groupName}>
                  <AccordionButton
                    _expanded={{
                      bg: accordionTitleBg,
                      color: accordionTitleColor,
                    }}
                    _hover={{ bg: accordionTitleHoverBg }}
                    px={4}
                    py={2}
                    fontWeight="bold"
                  >
                    <Box flex="1" textAlign="left" color={accordionTitleColor}>
                      {groupName}
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>
                  <AccordionPanel>
                    <SimpleGrid columns={columns} spacing={4}>
                      <CustomContainer>
                        {groupFields.map((field, index) => (
                          <DefinitionItem
                            key={index}
                            type={field.type}
                            libelle={field.label}
                            value={field.value}
                            link={field.link}
                            onBeforeNavigate={field.onBeforeNavigate}
                            description={
                              field.showDescriptions
                                ? field.description
                                : undefined
                            }
                          />
                        ))}
                      </CustomContainer>
                    </SimpleGrid>
                  </AccordionPanel>
                </AccordionItem>
              )
            )}
          </Accordion>
        )}
        <EntityActions
          entity={entity}
          handleClickUpdate={handleClickUpdate}
          handleClickDelete={handleClickDelete}
          handleClickList={() => handleNavigation(endpoint)}
          customActions={customActions}
          isUpdateDisabled={isUpdateDisabled} // 🆕 Passer la prop pour désactiver Mettre à jour
        />
        {entity?.id && entityName && (
          <EntityHistoryCollapse
            entityName={entityName}
            entityId={entity.id}
            maxVisible={5} // ou 10, comme tu veux
          />
        )}
      </VStack>
    </Box>
  );
};

export default ReadOnlyEntity;
