import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverBody,
  Box,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";

import FinancialSupportMiniChart from "./FinancialSupportMiniChart";
import FinancialSupport from "../../entities/FinancialSupport";
import { useState } from "react";

type Props = {
  support: FinancialSupport; // idéalement ton type FinancialSupport
  children: React.ReactNode;
};

const FinancialSupportHover = ({ support, children }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const bg = useColorModeValue("white", "gray.800");

  return (
    <Popover
      trigger="hover"
      placement="right"
      openDelay={200}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
    >
      <PopoverTrigger>
        <Box cursor="pointer" display="inline-block">
          {children}
        </Box>
      </PopoverTrigger>

      <PopoverContent
        p={3}
        bg={bg}
        borderRadius="xl"
        shadow="xl"
        border="1px solid"
        borderColor={useColorModeValue("gray.200", "gray.700")}
        width="420px"
      >
        <PopoverBody>
          <Text fontWeight="bold">{support.label}</Text>
          <Text fontSize="xs" color="gray.500">
            {support.isin}
          </Text>

          <Box mt={1}>
            {isOpen && <FinancialSupportMiniChart id={support.id} />}
          </Box>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
};

export default FinancialSupportHover;
