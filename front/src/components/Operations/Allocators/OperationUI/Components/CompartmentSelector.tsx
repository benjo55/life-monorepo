import {
  Box,
  Text,
  useColorModeValue,
  VStack,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import { Package } from "lucide-react";
import { formatNumberFr } from "../../../../../functions/functions";
import MyRadio from "../../../../Commons/Basic/MyRadio";
import { OperationMode } from "../../OperationCore/operation.enums";
import { OperationCategory } from "../../OperationCore/operation.types";

interface CompartmentItem {
  id: number;
  label: string;
  currentValue: number;
  isDefault?: boolean;

  // 🔥 optionnel (si dispo dans certains cas)
  supports?: unknown[];
}

interface Props {
  compartments: CompartmentItem[];
  selectedId?: number;
  onSelect: (id?: number) => void;
  totalContractValue?: number;
  operationMode?: OperationMode;
  category: OperationCategory; // 🔥 NEW (pour règles d'affichage spécifiques)
}

const CompartmentSelector: React.FC<Props> = ({
  compartments,
  selectedId,
  onSelect,
  totalContractValue = 0,
  operationMode = OperationMode.GLOBAL,
  category,
}) => {
  const trackColor = useColorModeValue("gray.200", "gray.600");
  const fillColor = useColorModeValue("blue.500", "blue.300");

  const defaultAmountColor = useColorModeValue("gray.800", "gray.100");
  const defaultSubtleColor = useColorModeValue("gray.600", "gray.400");

  /* =========================================
     🎯 FACTORISATION STYLES
  ========================================= */

  const getDisplayStyles = (isSelected: boolean) => ({
    amountColor: isSelected ? "white" : defaultAmountColor,
    percentColor: isSelected ? "whiteAlpha.900" : defaultSubtleColor,
    barBg: isSelected ? "whiteAlpha.300" : trackColor,
    barFill: isSelected ? "white" : fillColor,
    percentOpacity: isSelected ? 1 : 0.8,
  });

  const isAllSelected = selectedId === undefined;
  const allStyles = getDisplayStyles(isAllSelected);

  return (
    <Wrap spacing="16px">
      {/* ========================================
          🔥 TOUS LES COMPARTIMENTS
      ======================================== */}
      <WrapItem>
        <MyRadio
          value="all"
          isChecked={isAllSelected}
          onChange={() => onSelect(undefined)}
          icon={<Package size={18} />}
          highlight={isAllSelected}
          description={
            <VStack align="start" spacing={1} w="100%">
              <Text fontWeight="semibold" color={allStyles.amountColor}>
                {formatNumberFr(totalContractValue, { min: 2, max: 2 })} €
              </Text>

              <Text
                fontSize="xs"
                color={allStyles.percentColor}
                opacity={allStyles.percentOpacity}
              >
                Poids 100.00 %
              </Text>

              <Box
                mt={1}
                h="4px"
                w="100%"
                bg={allStyles.barBg}
                borderRadius="full"
                overflow="hidden"
              >
                <Box
                  h="100%"
                  w="100%"
                  bg={allStyles.barFill}
                  borderRadius="full"
                />
              </Box>
            </VStack>
          }
        >
          Tous les compartiments
        </MyRadio>
      </WrapItem>

      {/* ========================================
          COMPARTIMENTS
      ======================================== */}
      {compartments.map((comp) => {
        const weight =
          totalContractValue > 0 ? comp.currentValue / totalContractValue : 0;

        const isSelected = selectedId === comp.id;
        const styles = getDisplayStyles(isSelected);

        /* =========================================
           🔥 LOGIQUE UNIFIÉE (AUTO + MANUAL)
        ========================================= */

        const total = comp.currentValue ?? 0;

        // const hasTarget =
        //   comp.supports?.some((s: any) => s.flow === OperationFlow.TARGET) ??
        //   false;

        // const isActive = total > 0 || hasTarget;

        const isSelectable = (() => {
          // 🔥 CONTRIBUTION MANUAL → tout sélectionnable
          if (
            category === OperationCategory.INVEST &&
            operationMode === OperationMode.MANUAL
          ) {
            return true;
          }

          // 🔥 AUTRES CAS
          return total > 0;
        })();

        return (
          <WrapItem key={`compartment-${comp.id}`}>
            <Box
              opacity={isSelectable ? 1 : 0.5}
              cursor={isSelectable ? "pointer" : "not-allowed"}
            >
              <MyRadio
                value={String(comp.id)}
                isChecked={isSelected}
                onChange={() => {
                  if (!isSelectable) return;
                  onSelect(comp.id);
                }}
                icon={<Package size={18} />}
                badge={comp.isDefault ? "Global" : undefined}
                highlight={isSelected}
                isDisabled={!isSelectable}
                description={
                  <VStack align="start" spacing={1} w="100%">
                    <Text fontWeight="semibold" color={styles.amountColor}>
                      {formatNumberFr(comp.currentValue, {
                        min: 2,
                        max: 2,
                      })}{" "}
                      €
                    </Text>

                    <Text
                      fontSize="xs"
                      color={styles.percentColor}
                      opacity={styles.percentOpacity}
                    >
                      Poids {(weight * 100).toFixed(2)} %
                    </Text>

                    <Box
                      mt={1}
                      h="4px"
                      w="100%"
                      bg={styles.barBg}
                      borderRadius="full"
                      overflow="hidden"
                    >
                      <Box
                        h="100%"
                        w={`${weight * 100}%`}
                        bg={styles.barFill}
                        borderRadius="full"
                        transition="width 0.3s ease"
                      />
                    </Box>
                  </VStack>
                }
              >
                {comp.label}
              </MyRadio>
            </Box>
          </WrapItem>
        );
      })}
    </Wrap>
  );
};

export default CompartmentSelector;
