import {
  Box,
  Divider,
  Grid,
  GridItem,
  Heading,
  HStack,
  Progress,
  Stat,
  StatHelpText,
  StatLabel,
  StatNumber,
  Text,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import CountUp from "react-countup";
import { formatEuro } from "../../functions/functions";

interface Props {
  initialPremium?: number;
  paidExecuted?: number;
  paidPending?: number;
  totalPayments?: number;
  withdrawnExecuted?: number;
  withdrawnPending?: number;
  totalWithdrawals?: number;
  netInvested?: number;
  currentValue?: number;
  performancePercent?: number;
  totalSwitches?: number;
  totalSwitchesAmount?: number;
}

const MotionBox = motion.create(Box);

const ContractFinancialStats = ({
  initialPremium = 0,
  paidExecuted = 0,
  paidPending = 0,
  totalPayments = 0,
  withdrawnExecuted = 0,
  withdrawnPending = 0,
  totalWithdrawals = 0,
  netInvested = 0,
  currentValue = 0,
  performancePercent = 0,
  totalSwitches = 0,
  totalSwitchesAmount = 0,
}: Props) => {
  const effectivePaid = paidExecuted ?? totalPayments;
  const pendingPaid = paidPending ?? 0;
  const effectiveWithdrawn = withdrawnExecuted ?? totalWithdrawals;
  const pendingWithdrawn = withdrawnPending ?? 0;
  const bgCard = useColorModeValue("white", "gray.900");
  const textColor = useColorModeValue("gray.700", "gray.200");
  const subTextColor = useColorModeValue("gray.500", "gray.400");
  const border = useColorModeValue("gray.200", "gray.700");

  const perfPositive = performancePercent > 0;
  const perfColor = perfPositive ? "green.500" : "red.500";
  const perfIcon = perfPositive ? <TrendingUpIcon /> : <TrendingDownIcon />;

  const gainLoss = currentValue - netInvested;

  return (
    <MotionBox
      bg={bgCard}
      borderWidth="1px"
      borderColor={border}
      borderRadius="2xl"
      shadow="md"
      p={6}
      mb={8}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Heading size="md" mb={5}>
        📊 Situation du contrat
      </Heading>

      <Grid templateColumns={{ base: "1fr", md: "2fr 1fr" }} gap={8}>
        {/* ======================== Colonne gauche ======================== */}
        <GridItem>
          <Grid
            templateColumns={{ base: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }}
            gap={6}
          >
            {/* --- Versement initial --- */}
            <Stat>
              <StatLabel color={textColor}>Versement initial</StatLabel>
              <StatNumber color="green.500" fontSize="xl">
                {formatEuro(initialPremium)}
              </StatNumber>
            </Stat>

            {/* --- Versements cumulés --- */}
            <Stat>
              <StatLabel color={textColor}>Versements cumulés</StatLabel>
              <StatNumber color="green.600" fontSize="xl">
                {formatEuro(totalPayments)}
              </StatNumber>
            </Stat>

            {/* --- Retraits cumulés --- */}
            <Stat>
              <StatLabel color={textColor}>Retraits cumulés</StatLabel>
              <StatNumber color="red.500" fontSize="xl">
                {formatEuro(totalWithdrawals)}
              </StatNumber>
            </Stat>

            {/* --- Arbitrages --- */}
            <Stat>
              <StatLabel color={textColor}>Arbitrages</StatLabel>
              <StatNumber color="purple.500" fontSize="xl">
                {formatEuro(totalSwitchesAmount)}
              </StatNumber>
              <StatHelpText>
                {totalSwitches} opération{totalSwitches > 1 ? "s" : ""}
              </StatHelpText>
            </Stat>

            {/* --- Net investi --- */}
            <Stat>
              <StatLabel color={textColor}>
                Net investi (hors opérations en attente)
              </StatLabel>
              <StatNumber color="blue.500" fontSize="xl">
                {formatEuro(netInvested)}
              </StatNumber>
            </Stat>

            {/* --- Valeur actuelle --- */}
            <Stat>
              <StatLabel color={textColor}>Valeur actuelle</StatLabel>
              <StatNumber color="teal.500" fontSize="2xl" fontWeight="bold">
                {formatEuro(currentValue)}
              </StatNumber>
              <StatHelpText>
                <Text color={gainLoss >= 0 ? "green.400" : "red.400"}>
                  {gainLoss >= 0 ? "+" : ""}
                  {formatEuro(gainLoss)}
                </Text>
              </StatHelpText>
            </Stat>

            {/* --- Performance --- */}
            <Stat>
              <StatLabel color={textColor}>Performance</StatLabel>
              <HStack align="center" spacing={2}>
                {perfIcon}
                <StatNumber color={perfColor} fontSize="2xl" fontWeight="bold">
                  <CountUp
                    end={performancePercent}
                    decimals={2}
                    decimal=","
                    suffix=" %"
                  />
                </StatNumber>
              </HStack>

              <Progress
                mt={2}
                size="sm"
                borderRadius="lg"
                value={Math.min(Math.abs(performancePercent), 100)}
                colorScheme={perfPositive ? "green" : "red"}
                bg={useColorModeValue("gray.100", "gray.700")}
              />
            </Stat>
          </Grid>
        </GridItem>

        {/* ======================== Colonne droite ======================== */}
        <GridItem>
          <VStack
            align="stretch"
            spacing={4}
            bg={useColorModeValue("gray.50", "gray.800")}
            borderRadius="lg"
            p={4}
          >
            <Text fontWeight="semibold" fontSize="sm" color={subTextColor}>
              Répartition synthétique :
            </Text>

            {/* Versements */}
            <HStack justify="space-between">
              <Text color="green.400">Versé effectif</Text>
              <Text color="green.400" fontWeight="bold">
                {formatEuro(effectivePaid)}
              </Text>
            </HStack>

            {pendingPaid > 0 && (
              <HStack justify="space-between">
                <Text color="orange.300" fontStyle="italic">
                  Versé en attente de dénouement
                </Text>
                <Text color="orange.300" fontWeight="bold">
                  {formatEuro(pendingPaid)}
                </Text>
              </HStack>
            )}

            {/* --- Retiré effectif --- */}
            <HStack justify="space-between">
              <Text color="red.500">Retiré effectif</Text>
              <Text color="red.500" fontWeight="bold">
                {formatEuro(effectiveWithdrawn)}
              </Text>
            </HStack>

            {/* --- Retiré en attente --- */}
            {pendingWithdrawn > 0 && (
              <HStack justify="space-between">
                <Text color="orange.400" fontStyle="italic">
                  Retiré en attente de dénouement
                </Text>
                <Text color="orange.400" fontWeight="bold">
                  {formatEuro(pendingWithdrawn)}
                </Text>
              </HStack>
            )}

            {/* --- Net investi --- */}
            <HStack justify="space-between">
              <Text color="blue.500">
                Net investi (hors opérations en attente)
              </Text>
              <Text color="blue.500" fontWeight="bold">
                {formatEuro(netInvested)}
              </Text>
            </HStack>

            <HStack justify="space-between">
              <Text color="purple.400">Arbitrages ({totalSwitches})</Text>
              <Text color="purple.400" fontWeight="bold">
                {formatEuro(totalSwitchesAmount)}
              </Text>
            </HStack>

            <Divider />

            {/* --- Valeur actuelle --- */}
            <HStack justify="space-between">
              <Text color={textColor}>Valeur actuelle</Text>
              <Text color="teal.500" fontWeight="bold">
                {formatEuro(currentValue)}
              </Text>
            </HStack>
          </VStack>
        </GridItem>
      </Grid>
    </MotionBox>
  );
};

export default ContractFinancialStats;
