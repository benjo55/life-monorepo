import { ChevronDownIcon, ChevronUpIcon } from "@chakra-ui/icons";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Button,
  HStack,
  SimpleGrid,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { BsGrid1X2Fill } from "react-icons/bs";
import { HiClipboardDocumentList } from "react-icons/hi2";
import { useDescriptionContext } from "../../context/DescriptionContext";
import useFormHandlers from "../../hooks/useFormHandlers";
import { Action } from "../../services/constants";
import { applyShowDescription } from "../../utils/helpers";
import GenericForm from "./Basic/GenericForm";
import HeaderContainer from "./Basic/HeaderContainer";
import DescriptionHeader from "./DescriptionHeader";
import { FormProps } from "./interfaces";

interface EditableEntityProps<TForm extends Record<string, unknown>> {
  action: Action;
  entityForm: TForm;
  setEntityForm: (form: TForm) => void;
  fields: FormProps;
  onCancel: () => void;
  onSubmit: (form: TForm) => void;
  heading: string;
  validationErrors?: string[] | null;
  columns?: number;
  isSubmitDisabled?: boolean;
}

const EditableEntity = <TForm extends Record<string, unknown>>({
  action,
  entityForm,
  setEntityForm,
  fields: { fields },
  onCancel,
  onSubmit,
  heading,
  validationErrors,
  columns = 1,
  isSubmitDisabled = false,
}: EditableEntityProps<TForm>) => {
  const setEntityFormFn = (updater: (prev: TForm) => TForm) => {
    setEntityForm(updater(entityForm));
  };

  const { handleChange, handleChangeRadio, handleChangeCheck, handleSubmit } =
    useFormHandlers({
      entityForm,
      setEntityForm: setEntityFormFn,
      onSubmit,
    });

  const { showDescriptions } = useDescriptionContext();
  const [enrichedFields, setEnrichedFields] = useState(() =>
    applyShowDescription(fields, showDescriptions),
  );

  const [openIndexes, setOpenIndexes] = useState<number[]>([0]);
  const [showAccordions, setShowAccordions] = useState<boolean>(false);

  // synchronise enrichedFields dès que showDescriptions change
  useEffect(() => {
    setEnrichedFields(applyShowDescription(fields, showDescriptions));
  }, [showDescriptions, fields]);

  const hasGroups = enrichedFields.some((field) => field.group);
  const groupedFields = enrichedFields.reduce(
    (groups, field) => {
      const group = field.group || "🔑 Autres";
      if (!groups[group]) groups[group] = [];
      groups[group].push(field);
      return groups;
    },
    {} as Record<string, typeof fields>,
  );

  const sortedGroupedFields = Object.fromEntries(
    Object.entries(groupedFields).sort(([a], [b]) =>
      a.slice(2).localeCompare(b.slice(2)),
    ),
  );

  const handleToggleAll = () => {
    if (openIndexes.length === Object.keys(groupedFields).length) {
      setOpenIndexes([]);
    } else {
      setOpenIndexes(Object.keys(groupedFields).map((_, index) => index));
    }
  };

  const toggleViewMode = () => {
    setShowAccordions((prev) => !prev);
  };

  const toggleAllDescriptions = () => {
    const shouldEnable = !enrichedFields.every((f) => f.showDescriptions);
    setEnrichedFields((prev) =>
      prev.map((f) => ({ ...f, showDescriptions: shouldEnable })),
    );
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

  return (
    <form onSubmit={handleSubmit}>
      {validationErrors && (
        <ul style={{ color: "red" }}>
          {validationErrors.map((error, index) => (
            <li key={index}>{error}</li>
          ))}
        </ul>
      )}

      <Box
        p={4}
        bg={bgBox}
        borderColor={borderBox}
        borderWidth="1px"
        borderRadius="2xl"
        boxShadow={shadowBox}
      >
        <HeaderContainer heading={heading} />
        <VStack align="stretch" spacing={4}>
          <HStack justify="space-between" alignItems="center">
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
                    {openIndexes.length ===
                    Object.keys(groupedFields).length ? (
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
              fields={enrichedFields}
              toggleAll={toggleAllDescriptions}
            />
          </HStack>
          {!hasGroups || !showAccordions ? (
            <SimpleGrid columns={columns} spacing={4}>
              <GenericForm
                action={action}
                fields={enrichedFields}
                handleChange={handleChange}
                handleCancel={onCancel}
                handleChangeCheck={handleChangeCheck}
                handleChangeRadio={handleChangeRadio}
                isSubmitDisabled={isSubmitDisabled}
              />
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
                      <Box
                        flex="1"
                        textAlign="left"
                        color={accordionTitleColor}
                      >
                        {groupName}
                      </Box>
                      <AccordionIcon />
                    </AccordionButton>
                    <AccordionPanel>
                      <GenericForm
                        action={action}
                        fields={groupFields}
                        handleChange={handleChange}
                        handleCancel={onCancel}
                        handleChangeCheck={handleChangeCheck}
                        handleChangeRadio={handleChangeRadio}
                        isSubmitDisabled={isSubmitDisabled}
                      />
                    </AccordionPanel>
                  </AccordionItem>
                ),
              )}
            </Accordion>
          )}
        </VStack>
      </Box>
    </form>
  );
};

export default EditableEntity;
