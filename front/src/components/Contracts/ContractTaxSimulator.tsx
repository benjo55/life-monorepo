import {
  Alert,
  AlertIcon,
  Badge,
  Box,
  Collapse,
  Divider,
  FormControl,
  FormHelperText,
  FormLabel,
  Grid,
  Heading,
  HStack,
  Icon,
  NumberInput,
  NumberInputField,
  Spinner,
  Stack,
  Switch,
  Text,
  Tooltip,
} from "@chakra-ui/react";
import { FaInfoCircle, FaLock, FaLockOpen } from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import Contract from "../../entities/Contract";
import Product from "../../entities/Product";
import {
  FiscalEventType,
  default as TaxProfile,
  TaxSimulationRequest,
  TaxResidency,
} from "../../entities/TaxProfile";
import {
  ContractFamily,
  CONTRACT_FAMILY_LABELS,
  ExitMode,
} from "../../entities/enums/contractFamily";
import APIClient from "../../services/api-client";
import { baseLife } from "../../services/constants";
import { useTaxSimulate } from "../TaxProfiles/useTaxProfiles";

interface Props {
  contract: Contract;
  product?: Product;
}

const fmtEur = (v?: number | null) =>
  v !== undefined && v !== null
    ? v.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })
    : "—";

const clamp = (v: number, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Math.max(min, Math.min(v, max));

const toFamily = (value: unknown): ContractFamily | null => {
  if (value === null || value === undefined || value === "") return null;

  if (typeof value === "number") {
    return Number.isInteger(value) ? (value as ContractFamily) : null;
  }

  if (typeof value === "string") {
    const n = Number(value);
    if (!Number.isNaN(n)) return n as ContractFamily;

    const e = (ContractFamily as Record<string, unknown>)[value];
    if (typeof e === "number") return e as ContractFamily;
  }

  return null;
};

const yearsSince = (date: Date | string | undefined): number => {
  if (!date) return 0;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return 0;

  const years = Math.floor(
    (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24 * 365.25),
  );
  return Math.max(0, years);
};

const estimateGainInWithdrawal = (
  grossWithdrawal: number,
  currentValue: number,
  latentGain: number,
): number => {
  if (grossWithdrawal <= 0 || currentValue <= 0 || latentGain <= 0) return 0;
  const ratio = clamp(latentGain / currentValue, 0, 1);
  return clamp(grossWithdrawal * ratio, 0, grossWithdrawal);
};

const ContractTaxSimulator = ({ contract, product }: Props) => {
  const family = toFamily(
    (product?.contractFamily ?? contract.product?.contractFamily) as unknown,
  );
  const familyLabel = family !== null ? CONTRACT_FAMILY_LABELS[family] : null;

  const profileClient = useMemo(
    () => new APIClient<TaxProfile>("taxProfiles/family", baseLife),
    [],
  );

  const {
    data: profile,
    isLoading: isProfileLoading,
    error: profileError,
  } = useQuery<TaxProfile, Error>({
    queryKey: ["taxProfiles", "family", family ?? "none"],
    queryFn: () => profileClient.get(family as number),
    enabled: family !== null,
  });

  const currentValue = Math.max(0, contract.currentValue ?? 0);

  // Primes nettes versées sur CE contrat (P dans la formule) : netInvested est le bon champ
  const contractNetInvested = Math.max(
    0,
    contract.netInvested ??
      contract.paidExecuted ??
      contract.initialPremium ??
      0,
  );

  // Total versements pour calcul du plafond fiscal (peut inclure d'autres contrats)
  const totalContributionsDefault = Math.max(
    0,
    contract.totalPayments ??
      contract.netInvested ??
      contract.paidExecuted ??
      contract.initialPremium ??
      0,
  );

  // Plus-value latente = V - P (peut être négative)
  const latentGainSigned = currentValue - contractNetInvested;
  const latentGain = Math.max(0, latentGainSigned);

  const defaultGrossWithdrawal = useMemo(() => {
    if (currentValue <= 0) return 0;
    return Math.round(clamp(currentValue * 0.1, 500, currentValue));
  }, [currentValue]);

  const [grossWithdrawal, setGrossWithdrawal] = useState(
    defaultGrossWithdrawal,
  );
  const [gainOverride, setGainOverride] = useState<number | null>(null);
  const [expertMode, setExpertMode] = useState(false);
  const [durationYears, setDurationYears] = useState(
    yearsSince(contract.dateEffect ?? contract.dateSign),
  );
  const [totalContributions, setTotalContributions] = useState(
    totalContributionsDefault,
  );
  const [isCouple, setIsCouple] = useState(!!contract.isJointContract);

  // Part de gains calculée automatiquement : M × (V - P) / V
  const autoGain = estimateGainInWithdrawal(
    grossWithdrawal,
    currentValue,
    latentGain,
  );
  const gainAmount =
    expertMode && gainOverride !== null ? gainOverride : autoGain;

  const gainRatio =
    currentValue > 0 ? clamp(latentGain / currentValue, 0, 1) : 0;

  useEffect(() => {
    setGrossWithdrawal(defaultGrossWithdrawal);
  }, [defaultGrossWithdrawal]);

  // Réinitialise l'override quand on désactive le mode expert
  useEffect(() => {
    if (!expertMode) setGainOverride(null);
  }, [expertMode]);

  const { mutate, data: result, isPending, error } = useTaxSimulate();

  // Requête dérivée des états courants
  const request = useMemo<TaxSimulationRequest | null>(() => {
    if (!profile || grossWithdrawal <= 0) return null;
    return {
      taxProfileId: profile.id,
      contractDurationYears: Math.max(0, durationYears),
      grossWithdrawal: clamp(grossWithdrawal, 0),
      gainAmount: clamp(gainAmount, 0, grossWithdrawal),
      totalContributionsAllContracts: clamp(totalContributions, 0),
      isCouple,
      exitMode: ExitMode.Capital,
      eventType: FiscalEventType.PartialWithdrawal,
      residency: TaxResidency.France,
      contributionsBefore70: 0,
      contributionsAfter70: 0,
      beneficiaryCount: 1,
      deathCapital: 0,
    };
  }, [
    profile,
    grossWithdrawal,
    gainAmount,
    durationYears,
    totalContributions,
    isCouple,
  ]);

  // Simulation automatique avec debounce 600 ms
  const mutateRef = useRef(mutate);
  mutateRef.current = mutate;
  useEffect(() => {
    if (!request) return;
    const timer = setTimeout(() => mutateRef.current(request), 600);
    return () => clearTimeout(timer);
  }, [request]);

  return (
    <Stack spacing={5}>
      <Box>
        <Heading as="h4" size="md" mb={2}>
          Fiscalite du contrat - Rachat partiel
        </Heading>
        <Text color="gray.600">
          Simulez l’impact fiscal d’un rachat partiel sur ce contrat. Les
          données sont pré-remplies depuis le contrat ; ajustez-les pour tester
          différents scénarios.
        </Text>
      </Box>

      <HStack spacing={3} flexWrap="wrap">
        <Badge colorScheme="purple">Contrat {contract.contractNumber}</Badge>
        {familyLabel ? (
          <Badge colorScheme="teal">Famille : {familyLabel}</Badge>
        ) : (
          <Badge colorScheme="red">Famille de contrat non renseignée</Badge>
        )}
        <Badge colorScheme="blue">
          Valeur actuelle : {fmtEur(currentValue)}
        </Badge>
        <Badge colorScheme={latentGainSigned >= 0 ? "green" : "red"}>
          {latentGainSigned >= 0 ? "Plus-value latente" : "Moins-value latente"}
          : {latentGainSigned >= 0 ? "+" : ""}
          {fmtEur(latentGainSigned)}
        </Badge>
      </HStack>

      {!familyLabel && (
        <Alert status="warning" borderRadius="md">
          <AlertIcon />
          Impossible de charger le profil fiscal : la famille du produit est
          vide.
        </Alert>
      )}

      {profileError && (
        <Alert status="error" borderRadius="md">
          <AlertIcon />
          {profileError.message}
        </Alert>
      )}

      {isProfileLoading && <Spinner size="md" />}

      {profile && (
        <>
          <Alert status="info" borderRadius="md">
            <AlertIcon />
            Profil applique: {profile.label}
          </Alert>

          <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap={4}>
            <FormControl>
              <FormLabel>Montant brut du rachat partiel (EUR)</FormLabel>
              <NumberInput
                value={grossWithdrawal}
                min={0}
                max={currentValue > 0 ? currentValue : undefined}
                onChange={(_, v) => {
                  setGrossWithdrawal(v || 0);
                }}
              >
                <NumberInputField />
              </NumberInput>
              <FormHelperText>
                Montant à retirer avant impôt. Ne peut excéder la valeur de
                rachat ({fmtEur(currentValue)}).
              </FormHelperText>
            </FormControl>

            {/* Bloc gains : calcul auto + mode expert */}
            <Box
              borderWidth="1px"
              borderRadius="md"
              borderColor={expertMode ? "orange.300" : "blue.200"}
              p={3}
              gridColumn={{ md: "span 2" }}
            >
              <HStack justify="space-between" mb={2}>
                <HStack>
                  <Text fontWeight="semibold" fontSize="sm">
                    Part de gains incluse dans le rachat
                  </Text>
                  <Tooltip
                    label={`Formule : M × (V−P) / V = ${grossWithdrawal.toLocaleString("fr-FR")} × ${(gainRatio * 100).toFixed(2)} % = ${fmtEur(autoGain)}`}
                    placement="top"
                    hasArrow
                  >
                    <Box cursor="help">
                      <Icon as={FaInfoCircle} color="gray.400" boxSize={3} />
                    </Box>
                  </Tooltip>
                </HStack>
                <HStack spacing={2}>
                  <Icon
                    as={expertMode ? FaLockOpen : FaLock}
                    color={expertMode ? "orange.500" : "blue.400"}
                    boxSize={3}
                  />
                  <Switch
                    size="sm"
                    colorScheme="orange"
                    isChecked={expertMode}
                    onChange={(e) => setExpertMode(e.target.checked)}
                  />
                  <Text
                    fontSize="xs"
                    color={expertMode ? "orange.600" : "gray.500"}
                  >
                    {expertMode
                      ? "Mode expert (saisie libre)"
                      : "Calcul automatique"}
                  </Text>
                </HStack>
              </HStack>

              {/* Affichage auto */}
              <Collapse in={!expertMode}>
                <HStack
                  bg="blue.50"
                  borderRadius="md"
                  px={3}
                  py={2}
                  justify="space-between"
                >
                  <Text fontSize="sm" color="gray.600">
                    {fmtEur(grossWithdrawal)} × {(gainRatio * 100).toFixed(2)} %
                    (taux de plus-value latente)
                  </Text>
                  <Text fontWeight="bold" color="blue.700">
                    = {fmtEur(autoGain)}
                  </Text>
                </HStack>
                <Text fontSize="sm" color="gray.500" mt={2}>
                  Formule légale :{" "}
                  <Text as="span" fontStyle="italic">
                    Gains = M × (V−P) / V
                  </Text>
                  <Text fontSize="sm" color="gray.500" mt={2}>
                    V = valeur de rachat ({fmtEur(currentValue)}), P = primes
                    nettes versées ({fmtEur(contractNetInvested)}). Part de
                    capital non imposée : {fmtEur(grossWithdrawal - autoGain)}.
                  </Text>
                </Text>
                {latentGain <= 0 && (
                  <Text fontSize="sm" color="orange.600" mt={1}>
                    Pas de plus-value latente : 0 € de gains taxables dans ce
                    rachat.
                  </Text>
                )}
              </Collapse>

              {/* Mode expert */}
              <Collapse in={expertMode}>
                <Divider my={2} />
                <HStack mb={1}>
                  <Text fontSize="md" color="orange.700">
                    Valeur auto : {fmtEur(autoGain)}
                  </Text>
                </HStack>
                <NumberInput
                  value={gainOverride ?? autoGain}
                  min={0}
                  max={grossWithdrawal}
                  onChange={(_, v) => setGainOverride(v || 0)}
                >
                  <NumberInputField borderColor="orange.300" />
                </NumberInput>
              </Collapse>
            </Box>

            <FormControl>
              <FormLabel>Durée de détention (années)</FormLabel>
              <NumberInput
                value={durationYears}
                min={0}
                max={80}
                onChange={(_, v) => setDurationYears(v || 0)}
              >
                <NumberInputField />
              </NumberInput>
              <FormHelperText>
                Calculée depuis la date d’effet. Détermine le taux d’IR
                applicable (taux réduit et abattement après 8 ans pour
                l’assurance-vie et la capitalisation).
              </FormHelperText>
            </FormControl>

            <FormControl>
              <FormLabel>Total versements tous contrats (EUR)</FormLabel>
              <NumberInput
                value={totalContributions}
                min={0}
                onChange={(_, v) => setTotalContributions(v || 0)}
              >
                <NumberInputField />
              </NumberInput>
              <FormHelperText>
                Somme des primes versées sur l’ensemble de vos contrats.
                Détermine le taux PFO applicable (7,5 % si total ≤ 150 000 €,
                12,8 % au-delà).
              </FormHelperText>
            </FormControl>

            <FormControl>
              <FormLabel>Situation familiale</FormLabel>
              <HStack mt={2}>
                <Switch
                  isChecked={isCouple}
                  onChange={(e) => setIsCouple(e.target.checked)}
                />
                <Text>{isCouple ? "Couple" : "Personne seule"}</Text>
              </HStack>
              <FormHelperText>
                Influe sur l’abattement annuel sur les gains : 4 600 € (personne
                seule) ou 9 200 € (couple soumis à imposition commune).
              </FormHelperText>
            </FormControl>
          </Grid>
        </>
      )}

      {error && (
        <Alert status="error" borderRadius="md">
          <AlertIcon />
          {error.message}
        </Alert>
      )}

      {result?.withdrawalTax && (
        <Box borderWidth="1px" borderRadius="md" p={4}>
          <HStack mb={3} justify="space-between">
            <Heading as="h5" size="sm">
              Résultat — Rachat partiel
            </Heading>
            {isPending && <Spinner size="sm" color="blue.400" />}
          </HStack>
          <HStack spacing={2} mb={2} flexWrap="wrap">
            {result.appliedTaxRuleVersionId && (
              <Badge colorScheme="cyan">
                Version règles: #{result.appliedTaxRuleVersionId}
              </Badge>
            )}
            {result.taxComputationId && (
              <Badge colorScheme="purple">
                Calcul: #{result.taxComputationId}
              </Badge>
            )}
          </HStack>
          <Stack spacing={1} fontSize="sm">
            <Text>Montant brut : {fmtEur(grossWithdrawal)}</Text>
            <Text>
              Base imposable : {fmtEur(result.withdrawalTax.netTaxableGain)}
            </Text>
            <Text>IR : {fmtEur(result.withdrawalTax.irAmount)}</Text>
            <Text>
              Prélèvements sociaux :{" "}
              {fmtEur(result.withdrawalTax.socialChargesAmount)}
            </Text>
            <Text fontWeight="bold" color="blue.700">
              Net reçu après impôt :{" "}
              {fmtEur(result.withdrawalTax.netWithdrawal)}
            </Text>
            <Text color="gray.600">
              Taux effectif : {result.withdrawalTax.effectiveTaxRate.toFixed(2)}{" "}
              %
            </Text>
            {!!result.warnings?.length && (
              <Text color="orange.600">
                Avertissements: {result.warnings.join(" | ")}
              </Text>
            )}
          </Stack>
        </Box>
      )}
    </Stack>
  );
};

export default ContractTaxSimulator;
