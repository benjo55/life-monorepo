import {
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  Box,
  Button,
  HStack,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";
import { groupByFirstLetter } from "../../functions/functions";
import FieldDescription from "../../entities/FieldDescription";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// Déclare le type explicite du prop items :
interface AlphaGroupedListProps {
  items: FieldDescription[];
}

export default function AlphaGroupedList({ items }: AlphaGroupedListProps) {
  const grouped = groupByFirstLetter(items, "entityName");
  const [openLetter, setOpenLetter] = useState<string | null>(null);

  return (
    <Box>
      <HStack spacing={2} mb={4} flexWrap="wrap">
        {alphabet.map((letter) => (
          <Button
            key={letter}
            size="sm"
            variant={grouped[letter]?.length ? "solid" : "ghost"}
            onClick={() => setOpenLetter(openLetter === letter ? null : letter)}
            isDisabled={!grouped[letter]?.length}
          >
            {letter}
          </Button>
        ))}
      </HStack>

      {alphabet.map((letter) =>
        grouped[letter]?.length ? (
          <Box key={letter} mb={4}>
            <Accordion allowToggle index={openLetter === letter ? 0 : -1}>
              <AccordionItem border="none">
                <AccordionButton fontWeight="bold" fontSize="xl">
                  <Text flex="1" textAlign="left">
                    {letter}
                  </Text>
                </AccordionButton>
                <AccordionPanel>
                  {grouped[letter].map((desc: FieldDescription) => (
                    <Box key={desc.id} p={2} borderBottom="1px solid #eee">
                      <Text fontWeight="semibold">
                        {desc.entityName} / {desc.fieldName}
                      </Text>
                      <Text fontSize="sm">{desc.description}</Text>
                    </Box>
                  ))}
                </AccordionPanel>
              </AccordionItem>
            </Accordion>
          </Box>
        ) : null
      )}
    </Box>
  );
}
