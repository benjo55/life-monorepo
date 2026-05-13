import { DeleteIcon } from "@chakra-ui/icons";
import {
  Badge,
  Box,
  HStack,
  IconButton,
  Input,
  ListItem,
  Select,
  Text,
  UnorderedList,
  Tooltip,
  useColorModeValue,
} from "@chakra-ui/react";
import {
  MANAGEMENT_MODES,
  ManagementMode,
} from "../../entities/enums/managementModes";
import useEntityPatch from "../../hooks/useEntityPatch";
import { baseLife, CACHE_KEYS, ENDPOINTS } from "../../services/constants";

type CompartmentUI = {
  id: number;
  contractId?: number;
  label: string;
  managementMode?: ManagementMode | null;
  notes?: string | null;
  createdDate: Date;
  updatedDate?: Date | null;
  isDefault?: boolean;
};

type Props = {
  compartment: CompartmentUI;
  idx: number;
  updateLabel: (idx: number, value: string) => void;
  updateMode: (idx: number, value: ManagementMode) => void;
  removeCompartment: (idx: number) => void;
};

const CompartmentRow: React.FC<Props> = ({
  compartment: c,
  idx,
  updateLabel,
  updateMode,
  removeCompartment,
}) => {
  const patchLabel = useEntityPatch<unknown, string>(
    c.id,
    baseLife,
    ENDPOINTS.COMPARTMENTS,
    "label",
    CACHE_KEYS.COMPARTMENTS,
    () => console.log("✅ Label mis à jour"),
    ["compartment", String(c.id)],
  );

  const modeInfo = MANAGEMENT_MODES.find((m) => m.value === c.managementMode);
  const isGlobal = c.isDefault === true;

  const bg = useColorModeValue(
    isGlobal ? "blue.50" : "whiteAlpha.50",
    isGlobal ? "blue.900" : "gray.700",
  );

  return (
    <Box borderWidth="1px" borderRadius="lg" p={3} mb={4} bg={bg}>
      <HStack justify="space-between" align="center" mb={2}>
        <HStack spacing={3}>
          {/* Label compartiment */}
          <Input
            value={c.label}
            onChange={(e) => updateLabel(idx, e.target.value)}
            onBlur={(e) => {
              if (!isGlobal && c.id > 0) patchLabel.mutate(e.target.value);
            }}
            maxW="280px"
            isDisabled={isGlobal}
            fontWeight={isGlobal ? "bold" : "normal"}
          />

          {/* Mode de gestion */}
          <Select
            value={c.managementMode ?? ManagementMode.Libre}
            onChange={(e) =>
              !isGlobal && updateMode(idx, e.target.value as ManagementMode)
            }
            maxW="280px"
            isDisabled={isGlobal}
          >
            {MANAGEMENT_MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </Select>

          {isGlobal && (
            <Badge colorScheme="blue" variant="solid">
              🔒 Global
            </Badge>
          )}
        </HStack>

        {/* Bouton suppression */}
        <Tooltip
          label={
            isGlobal
              ? "Le compartiment global ne peut pas être supprimé"
              : "Supprimer ce compartiment"
          }
          openDelay={200}
        >
          <IconButton
            aria-label="Supprimer le compartiment"
            icon={<DeleteIcon />}
            size="sm"
            colorScheme={isGlobal ? "gray" : "red"}
            onClick={() => !isGlobal && removeCompartment(idx)}
            isDisabled={isGlobal}
          />
        </Tooltip>
      </HStack>

      {/* Description du mode */}
      {modeInfo && (
        <Box mb={2} pl={1}>
          <Text fontSize="sm" color="gray.600" mb={1}>
            {modeInfo.definition}
          </Text>
          <HStack align="start" spacing={8}>
            <Box>
              <Text fontSize="xs" color="green.700" fontWeight="bold">
                ✅ Avantages :
              </Text>
              <UnorderedList ml={4} fontSize="xs" color="green.600">
                {modeInfo.advantages.map((adv, i) => (
                  <ListItem key={i}>{adv}</ListItem>
                ))}
              </UnorderedList>
            </Box>
            <Box>
              <Text fontSize="xs" color="red.700" fontWeight="bold">
                ❌ Inconvénients :
              </Text>
              <UnorderedList ml={4} fontSize="xs" color="red.600">
                {modeInfo.disadvantages.map((dis, i) => (
                  <ListItem key={i}>{dis}</ListItem>
                ))}
              </UnorderedList>
            </Box>
          </HStack>
        </Box>
      )}
    </Box>
  );
};

export default CompartmentRow;
