import {
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Box,
  HStack,
  Button,
} from "@chakra-ui/react";
import { ContractFinancialSupport } from "../../../entities/ContractFinancialSupport";

interface Props {
  accordionSections: {
    title: React.ReactNode;
    supports: ContractFinancialSupport[];
  }[];
  openIndexes: number[];
  setOpenIndexes: React.Dispatch<React.SetStateAction<number[]>>;
  toggleAll: () => void;
  renderSupportsTable: (supports: ContractFinancialSupport[]) => JSX.Element;
}

const ContractSituationAccordion: React.FC<Props> = ({
  accordionSections,
  openIndexes,
  setOpenIndexes,
  toggleAll,
  renderSupportsTable,
}) => {
  return (
    <Box mb={6}>
      {/* 🔹 Bouton existant conservé */}
      <HStack justify="flex-end" mb={2}>
        <Button size="sm" onClick={toggleAll}>
          {openIndexes.length === accordionSections.length
            ? "Tout fermer"
            : "Tout ouvrir"}
        </Button>
      </HStack>

      {/* 🔹 ACCORDÉON IDENTIQUE */}
      <Accordion
        allowMultiple
        index={openIndexes}
        onChange={(indexes) =>
          setOpenIndexes(Array.isArray(indexes) ? indexes : [])
        }
      >
        {accordionSections.map((section, i) => (
          <AccordionItem key={i}>
            <AccordionButton>
              <Box flex="1" textAlign="left" fontWeight="bold">
                {section.title}
              </Box>
              <AccordionIcon />
            </AccordionButton>

            <AccordionPanel>
              {/* 🔥 TON TABLEAU ORIGINAL */}
              {renderSupportsTable(section.supports)}
            </AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </Box>
  );
};

export default ContractSituationAccordion;
