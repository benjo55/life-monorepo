import {
  Badge,
  Box,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  Tooltip,
} from "@chakra-ui/react";
import { FaLock, FaCheck, FaTimes, FaChevronRight } from "react-icons/fa";
import { useState } from "react";
import { useRecentTaxSimulations, useTaxProfiles } from "./useTaxProfiles";
import { FiscalEventType } from "../../entities/TaxProfile";
import TaxProfile from "../../entities/TaxProfile";
import { EXIT_MODE_LABELS } from "../../entities/enums/contractFamily";
import TaxSimulator from "./TaxSimulator";

const formatRate = (v?: number | null) =>
  v !== undefined && v !== null ? `${v} %` : "—";

const formatAmount = (v?: number | null) =>
  v !== undefined && v !== null ? `${v.toLocaleString("fr-FR")} €` : "—";

const eventLabel = (eventType: FiscalEventType) => {
  switch (eventType) {
    case FiscalEventType.PartialWithdrawal:
      return "Rachat partiel";
    case FiscalEventType.FullWithdrawal:
      return "Rachat total";
    case FiscalEventType.Arbitrage:
      return "Arbitrage";
    case FiscalEventType.Advance:
      return "Avance";
    case FiscalEventType.ProgrammedWithdrawal:
      return "Rachat programmé";
    case FiscalEventType.AnnuityConversion:
      return "Conversion rente";
    case FiscalEventType.Death:
      return "Décès";
    default:
      return "Simulation";
  }
};

const YesNo = ({ value }: { value: boolean }) =>
  value ? (
    <Icon as={FaCheck} color="green.500" />
  ) : (
    <Icon as={FaTimes} color="red.300" />
  );

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Flex justify="space-between" align="center" py={1}>
    <Text fontSize="sm" color="gray.600" flex="1">
      {label}
    </Text>
    <Box fontWeight="semibold" fontSize="sm">
      {value}
    </Box>
  </Flex>
);

const ProfileCard = ({
  profile,
  selected,
  onSelect,
}: {
  profile: TaxProfile;
  selected: boolean;
  onSelect: () => void;
}) => (
  <Card
    cursor="pointer"
    borderWidth={selected ? 2 : 1}
    borderColor={selected ? "blue.400" : "gray.200"}
    shadow={selected ? "md" : "sm"}
    _hover={{ borderColor: "blue.300", shadow: "md" }}
    onClick={onSelect}
  >
    <CardBody>
      <HStack justify="space-between" mb={2}>
        <Heading size="sm" color={selected ? "blue.600" : "gray.700"}>
          {profile.label}
        </Heading>
        <HStack>
          {profile.locked && (
            <Tooltip label="Profil système verrouillé">
              <Box>
                <Icon as={FaLock} color="gray.400" boxSize={3} />
              </Box>
            </Tooltip>
          )}
          {profile.hasSuccessionBenefit && (
            <Badge colorScheme="purple" fontSize="xs">
              Succession
            </Badge>
          )}
          {profile.entryDeductible && (
            <Badge colorScheme="green" fontSize="xs">
              Déductible
            </Badge>
          )}
          {profile.irExemptAfterThreshold && (
            <Badge colorScheme="orange" fontSize="xs">
              Exo IR
            </Badge>
          )}
        </HStack>
      </HStack>

      {profile.description && (
        <Text fontSize="xs" color="gray.500" mb={3} noOfLines={2}>
          {profile.description}
        </Text>
      )}

      <Divider mb={2} />

      <Stack spacing={0}>
        <Row
          label="Seuil durée"
          value={`${profile.durationThresholdYears} ans`}
        />
        <Row
          label="IR avant seuil"
          value={formatRate(profile.irRateBeforeThreshold)}
        />
        <Row
          label="IR après seuil"
          value={formatRate(profile.irRateAfterThreshold)}
        />
        <Row
          label="Prélèvements sociaux"
          value={formatRate(profile.socialChargesRate)}
        />
        <Row
          label="Abattement (célibataire)"
          value={formatAmount(profile.gainAllowanceSingle)}
        />
        <Row label="Sortie" value={EXIT_MODE_LABELS[profile.exitMode]} />
        <Row
          label="Rente = pension"
          value={<YesNo value={profile.renteTaxedAsPension} />}
        />
        <Row
          label="Art. 990 I"
          value={<YesNo value={profile.hasDeathTaxArticle990I} />}
        />
        <Row
          label="Art. 757 B"
          value={<YesNo value={profile.hasDeathTaxArticle757B} />}
        />
      </Stack>

      <Flex justify="flex-end" mt={2}>
        <Icon
          as={FaChevronRight}
          color={selected ? "blue.400" : "gray.300"}
          boxSize={3}
        />
      </Flex>
    </CardBody>
  </Card>
);

const TaxProfiles = () => {
  const { data: profiles, isLoading, error } = useTaxProfiles();
  const {
    data: recentComputations,
    isLoading: isLoadingRecent,
    error: recentError,
  } = useRecentTaxSimulations(20);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  if (isLoading) return <Spinner m={6} />;
  if (error)
    return (
      <Text color="red.500" m={4}>
        Erreur : {error.message}
      </Text>
    );

  const selected = profiles?.find((p) => p.id === selectedId) ?? null;

  return (
    <Box p={4}>
      <Heading size="md" mb={1}>
        Moteur de fiscalité
      </Heading>
      <Text color="gray.500" fontSize="sm" mb={6}>
        Profils fiscaux paramétrables par famille de contrat d'assurance
        financière. Sélectionnez un profil pour lancer une simulation.
      </Text>

      <Grid
        templateColumns={{
          base: "1fr",
          md: "repeat(2, 1fr)",
          xl: "repeat(3, 1fr)",
        }}
        gap={4}
        mb={8}
      >
        {profiles?.map((p) => (
          <ProfileCard
            key={p.id}
            profile={p}
            selected={p.id === selectedId}
            onSelect={() => setSelectedId(p.id === selectedId ? null : p.id)}
          />
        ))}
      </Grid>

      {selected && (
        <>
          <Divider mb={6} />
          <TaxSimulator profile={selected} />
        </>
      )}

      <Divider my={8} />

      <Card>
        <CardHeader pb={2}>
          <Heading size="sm">Historique des simulations fiscales</Heading>
          <Text fontSize="sm" color="gray.500" mt={1}>
            20 derniers calculs persistés par le moteur (audit et traçabilité).
          </Text>
        </CardHeader>
        <CardBody pt={2}>
          {isLoadingRecent && <Spinner size="sm" />}
          {recentError && (
            <Text color="red.500" fontSize="sm">
              Erreur chargement historique : {recentError.message}
            </Text>
          )}

          {!isLoadingRecent && !recentError && (
            <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={3}>
              {recentComputations?.map((item) => (
                <Box
                  key={item.id}
                  borderWidth="1px"
                  borderRadius="md"
                  p={3}
                  bg="gray.50"
                >
                  <HStack justify="space-between" mb={1}>
                    <Badge colorScheme="purple">Calcul #{item.id}</Badge>
                    <Badge colorScheme="blue">Profil #{item.taxProfileId}</Badge>
                  </HStack>
                  <Text fontSize="sm" fontWeight="semibold" mb={1}>
                    {eventLabel(item.eventType)}
                  </Text>
                  <Text fontSize="xs" color="gray.600">
                    Retrait brut : {formatAmount(item.grossWithdrawal)}
                  </Text>
                  <Text fontSize="xs" color="gray.600">
                    Gains : {formatAmount(item.gainAmount)}
                  </Text>
                  <Text fontSize="xs" color="gray.600">
                    Total taxes : {formatAmount(item.totalTax)}
                  </Text>
                  <Text fontSize="xs" color="gray.500" mt={1}>
                    {new Date(item.createdDate).toLocaleString("fr-FR")}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          )}
        </CardBody>
      </Card>
    </Box>
  );
};

export default TaxProfiles;
