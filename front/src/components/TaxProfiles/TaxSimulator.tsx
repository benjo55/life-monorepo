import {
  Alert,
  AlertIcon,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  Divider,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  Heading,
  HStack,
  Icon,
  NumberInput,
  NumberInputField,
  Select,
  Spinner,
  Stack,
  Switch,
  Text,
  Tooltip,
} from "@chakra-ui/react";
import { useState } from "react";
import { FaCalculator, FaInfoCircle } from "react-icons/fa";
import TaxProfile, {
  BeneficiaryAllocationInput,
  BeneficiaryRelation,
  FiscalEventType,
  PerCompartmentType,
  TaxSimulationRequest,
  TaxSimulationResult,
  TaxResidency,
} from "../../entities/TaxProfile";
import {
  ContractFamily,
  ExitMode,
  EXIT_MODE_LABELS,
} from "../../entities/enums/contractFamily";
import { useTaxSimulate } from "./useTaxProfiles";

// ─── Helpers ────────────────────────────────────────────────────────────────

const fmtEur = (v?: number | null) =>
  v !== undefined && v !== null
    ? v.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })
    : "—";

const fmtPct = (v?: number | null) =>
  v !== undefined && v !== null ? `${v.toFixed(2)} %` : "—";

const ResultRow = ({
  label,
  value,
  highlight,
  tooltip,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  tooltip?: string;
}) => (
  <Flex justify="space-between" align="center" py={1.5}>
    <HStack>
      <Text
        fontSize="sm"
        color={highlight ? "gray.800" : "gray.600"}
        fontWeight={highlight ? "semibold" : "normal"}
      >
        {label}
      </Text>
      {tooltip && (
        <Tooltip label={tooltip} placement="top" hasArrow>
          <Box>
            <Icon
              as={FaInfoCircle}
              color="gray.400"
              boxSize={3}
              cursor="help"
            />
          </Box>
        </Tooltip>
      )}
    </HStack>
    <Text
      fontWeight={highlight ? "bold" : "semibold"}
      color={highlight ? "blue.600" : "gray.800"}
      fontSize={highlight ? "md" : "sm"}
    >
      {value}
    </Text>
  </Flex>
);

// ─── Formulaire de simulation ────────────────────────────────────────────────

interface Props {
  profile: TaxProfile;
}

const PER_COMPARTMENT_LABELS: Record<PerCompartmentType, string> = {
  [PerCompartmentType.VoluntaryDeducted]: "Volontaire déduit",
  [PerCompartmentType.VoluntaryNonDeducted]: "Volontaire non déduit",
  [PerCompartmentType.EmployeeSavings]: "Épargne salariale",
  [PerCompartmentType.Mandatory]: "Obligatoire",
};

const EVENT_LABELS: Record<FiscalEventType, string> = {
  [FiscalEventType.PartialWithdrawal]: "Rachat partiel",
  [FiscalEventType.FullWithdrawal]: "Rachat total",
  [FiscalEventType.Arbitrage]: "Arbitrage",
  [FiscalEventType.Advance]: "Avance",
  [FiscalEventType.ProgrammedWithdrawal]: "Rachat programmé",
  [FiscalEventType.AnnuityConversion]: "Conversion rente",
  [FiscalEventType.Death]: "Décès",
};

const RESIDENCY_LABELS: Record<TaxResidency, string> = {
  [TaxResidency.France]: "France",
  [TaxResidency.Eee]: "UE/EEE",
  [TaxResidency.NonEee]: "Hors UE/EEE",
};

const defaultRequest = (profileId: number): TaxSimulationRequest => ({
  taxProfileId: profileId,
  contractDurationYears: 10,
  grossWithdrawal: 50_000,
  gainAmount: 10_000,
  totalContributionsAllContracts: 80_000,
  isCouple: false,
  exitMode: ExitMode.Capital,
  eventType: FiscalEventType.PartialWithdrawal,
  residency: TaxResidency.France,
  applyProgressiveScale: false,
  progressiveScaleRate: 30,
  perCompartments: [],
  contributionsBefore70: 0,
  contributionsAfter70: 0,
  beneficiaryCount: 1,
  deathCapital: 0,
  beneficiaries: [],
  isDismemberedClause: false,
  usufructuaryAgeAtDeath: 70,
});

const TaxSimulator = ({ profile }: Props) => {
  const [req, setReq] = useState<TaxSimulationRequest>(
    defaultRequest(profile.id),
  );
  const { mutate, data: result, isPending, error } = useTaxSimulate();

  const set = <K extends keyof TaxSimulationRequest>(
    key: K,
    value: TaxSimulationRequest[K],
  ) => setReq((prev) => ({ ...prev, taxProfileId: profile.id, [key]: value }));

  const isPerProfile =
    profile.contractFamily === ContractFamily.PERIndividuel ||
    profile.contractFamily === ContractFamily.PERCollectif ||
    profile.contractFamily === ContractFamily.PERObligatoire;

  const setPerCompartment = (
    type: PerCompartmentType,
    field: "capitalAmount" | "gainAmount",
    value: number,
  ) => {
    setReq((prev) => {
      const items = [...(prev.perCompartments ?? [])];
      const idx = items.findIndex((x) => x.type === type);
      if (idx >= 0) {
        items[idx] = { ...items[idx], [field]: Math.max(0, value || 0) };
      } else {
        items.push({
          type,
          capitalAmount: field === "capitalAmount" ? Math.max(0, value || 0) : 0,
          gainAmount: field === "gainAmount" ? Math.max(0, value || 0) : 0,
        });
      }
      return { ...prev, taxProfileId: profile.id, perCompartments: items };
    });
  };

  const getPerValue = (
    type: PerCompartmentType,
    field: "capitalAmount" | "gainAmount",
  ) => req.perCompartments?.find((x) => x.type === type)?.[field] ?? 0;

  const buildBeneficiaries = (): BeneficiaryAllocationInput[] => {
    const count = Math.max(1, req.beneficiaryCount || 1);
    const split = Number((100 / count).toFixed(2));
    return Array.from({ length: count }, (_, i) => ({
      name: `Bénéficiaire ${i + 1}`,
      relation: BeneficiaryRelation.Other,
      sharePercent: split,
      isExempt: false,
      isUsufructuary: req.isDismemberedClause ? i === 0 : false,
    }));
  };

  const handleSimulate = () =>
    mutate({
      ...req,
      taxProfileId: profile.id,
      isNonResidentFiscal: req.residency !== TaxResidency.France,
      beneficiaries: buildBeneficiaries(),
    });

  return (
    <Box>
      <Heading size="sm" mb={4} color="blue.700">
        <Icon as={FaCalculator} mr={2} />
        Simulateur — {profile.label}
      </Heading>

      <Grid
        templateColumns={{
          base: "1fr",
          md: "repeat(2, 1fr)",
          lg: "repeat(3, 1fr)",
        }}
        gap={4}
        mb={6}
      >
        {/* Durée */}
        <FormControl>
          <FormLabel fontSize="sm">Durée de détention (années)</FormLabel>
          <NumberInput
            value={req.contractDurationYears}
            min={0}
            max={50}
            onChange={(_, v) => set("contractDurationYears", v || 0)}
          >
            <NumberInputField />
          </NumberInput>
          {req.contractDurationYears >= profile.durationThresholdYears ? (
            <Badge colorScheme="green" mt={1} fontSize="xs">
              ≥ {profile.durationThresholdYears} ans : régime favorable
            </Badge>
          ) : (
            <Badge colorScheme="red" mt={1} fontSize="xs">
              &lt; {profile.durationThresholdYears} ans : régime standard
            </Badge>
          )}
        </FormControl>

        {/* Mode sortie */}
        <FormControl>
          <FormLabel fontSize="sm">Mode de sortie</FormLabel>
          <Select
            value={req.exitMode}
            onChange={(e) =>
              set("exitMode", Number(e.target.value) as ExitMode)
            }
            size="md"
          >
            {Object.entries(EXIT_MODE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </FormControl>

        <FormControl>
          <FormLabel fontSize="sm">Type d'événement fiscal</FormLabel>
          <Select
            value={req.eventType}
            onChange={(e) =>
              set("eventType", Number(e.target.value) as FiscalEventType)
            }
            size="md"
          >
            {Object.entries(EVENT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </FormControl>

        <FormControl>
          <FormLabel fontSize="sm">Résidence fiscale</FormLabel>
          <Select
            value={req.residency}
            onChange={(e) =>
              set("residency", Number(e.target.value) as TaxResidency)
            }
          >
            {Object.entries(RESIDENCY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </FormControl>

        <FormControl>
          <FormLabel fontSize="sm">Option barème progressif</FormLabel>
          <HStack mt={2}>
            <Switch
              isChecked={!!req.applyProgressiveScale}
              onChange={(e) => set("applyProgressiveScale", e.target.checked)}
            />
            <Text fontSize="sm">
              {req.applyProgressiveScale ? "Activé" : "PFU / taux profil"}
            </Text>
          </HStack>
        </FormControl>

        {req.applyProgressiveScale && (
          <FormControl>
            <FormLabel fontSize="sm">Taux marginal IR (%)</FormLabel>
            <NumberInput
              value={req.progressiveScaleRate ?? 30}
              min={0}
              max={60}
              onChange={(_, v) => set("progressiveScaleRate", v || 0)}
            >
              <NumberInputField />
            </NumberInput>
          </FormControl>
        )}

        {/* Couple */}
        <FormControl>
          <FormLabel fontSize="sm">Situation familiale</FormLabel>
          <HStack mt={2}>
            <Switch
              isChecked={req.isCouple}
              onChange={(e) => set("isCouple", e.target.checked)}
            />
            <Text fontSize="sm">
              {req.isCouple ? "Couple marié / pacsé" : "Personne seule"}
            </Text>
          </HStack>
        </FormControl>

        {/* Rachat brut */}
        <FormControl>
          <FormLabel fontSize="sm">Montant brut du rachat (€)</FormLabel>
          <NumberInput
            value={req.grossWithdrawal}
            min={0}
            onChange={(_, v) => set("grossWithdrawal", v || 0)}
          >
            <NumberInputField />
          </NumberInput>
        </FormControl>

        {/* Gains */}
        <FormControl>
          <FormLabel fontSize="sm">Gains inclus dans le rachat (€)</FormLabel>
          <NumberInput
            value={req.gainAmount}
            min={0}
            onChange={(_, v) => set("gainAmount", v || 0)}
          >
            <NumberInputField />
          </NumberInput>
        </FormControl>

        {/* Versements totaux tous contrats */}
        <FormControl>
          <FormLabel fontSize="sm">
            Total versements tous contrats (€)
            <Tooltip
              label="Permet d'appliquer le bon taux selon le plafond de 150 000 €"
              placement="top"
              hasArrow
            >
              <Box as="span" ml={1}>
                <Icon as={FaInfoCircle} color="gray.400" boxSize={3} />
              </Box>
            </Tooltip>
          </FormLabel>
          <NumberInput
            value={req.totalContributionsAllContracts}
            min={0}
            onChange={(_, v) => set("totalContributionsAllContracts", v || 0)}
          >
            <NumberInputField />
          </NumberInput>
        </FormControl>

        {/* Fiscalité décès */}
        {(profile.hasDeathTaxArticle990I || profile.hasDeathTaxArticle757B) && (
          <>
            <FormControl>
              <FormLabel fontSize="sm">Capital décès total (€)</FormLabel>
              <NumberInput
                value={req.deathCapital}
                min={0}
                onChange={(_, v) => set("deathCapital", v || 0)}
              >
                <NumberInputField />
              </NumberInput>
            </FormControl>

            <FormControl>
              <FormLabel fontSize="sm">Versements avant 70 ans (€)</FormLabel>
              <NumberInput
                value={req.contributionsBefore70}
                min={0}
                onChange={(_, v) => set("contributionsBefore70", v || 0)}
              >
                <NumberInputField />
              </NumberInput>
            </FormControl>

            <FormControl>
              <FormLabel fontSize="sm">Versements après 70 ans (€)</FormLabel>
              <NumberInput
                value={req.contributionsAfter70}
                min={0}
                onChange={(_, v) => set("contributionsAfter70", v || 0)}
              >
                <NumberInputField />
              </NumberInput>
            </FormControl>

            <FormControl>
              <FormLabel fontSize="sm">Nombre de bénéficiaires</FormLabel>
              <NumberInput
                value={req.beneficiaryCount}
                min={1}
                max={20}
                onChange={(_, v) => set("beneficiaryCount", v || 1)}
              >
                <NumberInputField />
              </NumberInput>
            </FormControl>

            <FormControl>
              <FormLabel fontSize="sm">Clause démembrée</FormLabel>
              <HStack mt={2}>
                <Switch
                  isChecked={!!req.isDismemberedClause}
                  onChange={(e) => set("isDismemberedClause", e.target.checked)}
                />
                <Text fontSize="sm">
                  {req.isDismemberedClause ? "Usufruit / nue-propriété" : "Standard"}
                </Text>
              </HStack>
            </FormControl>

            {req.isDismemberedClause && (
              <>
                <FormControl>
                  <FormLabel fontSize="sm">Âge usufruitier au décès</FormLabel>
                  <NumberInput
                    value={req.usufructuaryAgeAtDeath ?? 70}
                    min={18}
                    max={110}
                    onChange={(_, v) => set("usufructuaryAgeAtDeath", v || 70)}
                  >
                    <NumberInputField />
                  </NumberInput>
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="sm">Quote-part usufruit (%)</FormLabel>
                  <NumberInput
                    value={req.usufructSharePercent ?? 0}
                    min={0}
                    max={100}
                    onChange={(_, v) => set("usufructSharePercent", v || 0)}
                  >
                    <NumberInputField />
                  </NumberInput>
                </FormControl>
              </>
            )}
          </>
        )}

        {isPerProfile && (
          <Box borderWidth="1px" borderRadius="md" p={3} gridColumn={{ lg: "span 3" }}>
            <Heading size="xs" mb={2} color="purple.700">
              PER multi-compartiments
            </Heading>
            <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={3}>
              {Object.entries(PER_COMPARTMENT_LABELS).map(([key, label]) => {
                const type = Number(key) as PerCompartmentType;
                return (
                  <Box key={key} borderWidth="1px" borderRadius="md" p={2}>
                    <Text fontSize="xs" fontWeight="semibold" mb={2}>
                      {label}
                    </Text>
                    <FormControl mb={2}>
                      <FormLabel fontSize="xs">Capital</FormLabel>
                      <NumberInput
                        value={getPerValue(type, "capitalAmount")}
                        min={0}
                        onChange={(_, v) => setPerCompartment(type, "capitalAmount", v || 0)}
                      >
                        <NumberInputField />
                      </NumberInput>
                    </FormControl>
                    <FormControl>
                      <FormLabel fontSize="xs">Gains</FormLabel>
                      <NumberInput
                        value={getPerValue(type, "gainAmount")}
                        min={0}
                        onChange={(_, v) => setPerCompartment(type, "gainAmount", v || 0)}
                      >
                        <NumberInputField />
                      </NumberInput>
                    </FormControl>
                  </Box>
                );
              })}
            </Grid>
          </Box>
        )}
      </Grid>

      <Button
        colorScheme="blue"
        onClick={handleSimulate}
        isLoading={isPending}
        leftIcon={<Icon as={FaCalculator} />}
        mb={6}
      >
        Calculer la fiscalité
      </Button>

      {error && (
        <Alert status="error" mb={4} borderRadius="md">
          <AlertIcon />
          {error.message}
        </Alert>
      )}

      {isPending && <Spinner />}

      {result && <SimulationResultPanel result={result} />}
    </Box>
  );
};

// ─── Panneau de résultats ─────────────────────────────────────────────────────

const SimulationResultPanel = ({ result }: { result: TaxSimulationResult }) => (
  <Stack spacing={6}>
    <HStack>
      <Badge
        colorScheme={result.isAfterDurationThreshold ? "green" : "orange"}
        fontSize="sm"
        px={3}
        py={1}
        borderRadius="full"
      >
        {result.isAfterDurationThreshold
          ? "Régime fiscal favorable (après seuil)"
          : "Régime standard (avant seuil)"}
      </Badge>
    </HStack>

    {/* Rachat / Capital */}
    {result.withdrawalTax && (
      <Card borderLeft="4px solid" borderLeftColor="blue.400">
        <CardBody>
          <Heading size="xs" color="blue.700" mb={3}>
            Fiscalité sur rachat en capital
          </Heading>
          <Stack spacing={0} divider={<Divider />}>
            <ResultRow
              label="Gain brut retiré"
              value={fmtEur(result.withdrawalTax.grossGain)}
            />
            <ResultRow
              label="Abattement appliqué"
              value={fmtEur(result.withdrawalTax.gainAllowanceApplied)}
            />
            <ResultRow
              label="Gain net imposable"
              value={fmtEur(result.withdrawalTax.netTaxableGain)}
              highlight
            />
            <ResultRow
              label={`IR (${fmtPct(result.withdrawalTax.irRate)})`}
              value={fmtEur(result.withdrawalTax.irAmount)}
            />
            <ResultRow
              label={`Prélèvements sociaux (${fmtPct(result.withdrawalTax.socialChargesRate)})`}
              value={fmtEur(result.withdrawalTax.socialChargesAmount)}
            />
            <ResultRow
              label="Total taxes"
              value={fmtEur(result.withdrawalTax.totalTax)}
              highlight
            />
            <ResultRow
              label="Net reçu après impôt"
              value={fmtEur(result.withdrawalTax.netWithdrawal)}
              highlight
              tooltip="Montant brut retiré moins toutes les taxes"
            />
            <ResultRow
              label="Taux effectif global"
              value={fmtPct(result.withdrawalTax.effectiveTaxRate)}
            />
          </Stack>

          {result.withdrawalTax.breakdown.length > 0 && (
            <Box mt={3} bg="gray.50" p={3} borderRadius="md">
              <Text fontSize="xs" fontWeight="bold" color="gray.600" mb={1}>
                Détail du calcul
              </Text>
              {result.withdrawalTax.breakdown.map((b, i) => (
                <Text key={i} fontSize="xs" color="gray.600">
                  • {b}
                </Text>
              ))}
            </Box>
          )}

          {!!result.withdrawalTax.perCompartmentTaxes?.length && (
            <Box mt={3} bg="purple.50" p={3} borderRadius="md">
              <Text fontSize="xs" fontWeight="bold" color="purple.700" mb={1}>
                Détail PER multi-compartiments
              </Text>
              {result.withdrawalTax.perCompartmentTaxes.map((item, i) => (
                <Text key={i} fontSize="xs" color="gray.700">
                  • {PER_COMPARTMENT_LABELS[item.type]} : capital taxable {fmtEur(item.capitalTaxable)}, gains taxables {fmtEur(item.gainTaxable)}, taxes {fmtEur(item.totalTax)}
                </Text>
              ))}
            </Box>
          )}
        </CardBody>
      </Card>
    )}

    {/* Rente */}
    {result.renteTax && (
      <Card borderLeft="4px solid" borderLeftColor="purple.400">
        <CardBody>
          <Heading size="xs" color="purple.700" mb={3}>
            Fiscalité en cas de sortie en rente
          </Heading>
          {result.renteTax.notes.map((n, i) => (
            <Text key={i} fontSize="sm" color="gray.700">
              • {n}
            </Text>
          ))}
          {result.renteTax.partImposable && (
            <Badge mt={2} colorScheme="purple">
              Fraction imposable : {result.renteTax.partImposable} %
            </Badge>
          )}
        </CardBody>
      </Card>
    )}

    {/* Décès */}
    {result.deathTax && (
      <Card borderLeft="4px solid" borderLeftColor="red.400">
        <CardBody>
          <Heading size="xs" color="red.700" mb={3}>
            Fiscalité au décès
          </Heading>

          {result.deathTax.article990I_TaxableBase !== undefined && (
            <Box mb={3}>
              <Text fontSize="sm" fontWeight="bold" color="gray.700" mb={1}>
                Article 990 I CGI (versements avant 70 ans)
              </Text>
              <Stack spacing={0} divider={<Divider />}>
                <ResultRow
                  label="Base (versements avant 70 ans)"
                  value={fmtEur(result.deathTax.article990I_TaxableBase)}
                />
                <ResultRow
                  label="Abattement total bénéficiaires"
                  value={fmtEur(result.deathTax.article990I_AllowanceTotal)}
                />
                <ResultRow
                  label="Taxe Art. 990 I"
                  value={fmtEur(result.deathTax.article990I_TaxAmount)}
                  highlight
                />
              </Stack>
            </Box>
          )}

          {result.deathTax.article757B_TaxableContributions !== undefined && (
            <Box mb={3}>
              <Text fontSize="sm" fontWeight="bold" color="gray.700" mb={1}>
                Article 757 B CGI (versements après 70 ans)
              </Text>
              <Stack spacing={0} divider={<Divider />}>
                <ResultRow
                  label="Versements après 70 ans"
                  value={fmtEur(
                    result.deathTax.article757B_TaxableContributions,
                  )}
                />
                <ResultRow
                  label="Abattement global"
                  value={fmtEur(result.deathTax.article757B_AllowanceApplied)}
                />
                <ResultRow
                  label="Base soumise aux droits de succession"
                  value={fmtEur(
                    result.deathTax.article757B_TaxableAfterAllowance,
                  )}
                  highlight
                />
              </Stack>
            </Box>
          )}

          {result.deathTax.notes.map((n, i) => (
            <Text key={i} fontSize="xs" color="gray.600" mt={1}>
              • {n}
            </Text>
          ))}

          {!!result.deathTax.beneficiaryTaxAllocations?.length && (
            <Box mt={3} bg="red.50" p={3} borderRadius="md">
              <Text fontSize="xs" fontWeight="bold" color="red.700" mb={1}>
                Ventilation par bénéficiaire
              </Text>
              {result.deathTax.beneficiaryTaxAllocations.map((b, i) => (
                <Text key={i} fontSize="xs" color="gray.700">
                  • {b.beneficiaryLabel} ({b.allocationPercent.toFixed(2)} %) : Taxe 990 I {fmtEur(b.tax990I)}, base 757 B {fmtEur(b.taxable757B)}
                </Text>
              ))}
            </Box>
          )}
        </CardBody>
      </Card>
    )}

    {/* Notes globales */}
    {result.notes.length > 0 && (
      <Alert status="info" borderRadius="md">
        <AlertIcon />
        <Stack spacing={1}>
          {result.notes.map((n, i) => (
            <Text key={i} fontSize="sm">
              {n}
            </Text>
          ))}
        </Stack>
      </Alert>
    )}
  </Stack>
);

export default TaxSimulator;
