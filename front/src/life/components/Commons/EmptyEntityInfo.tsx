import { Flex, Icon, Text, useColorModeValue, Button } from "@chakra-ui/react";
import { IconType } from "react-icons";
import { MdInfoOutline } from "react-icons/md";

interface EmptyEntityInfoProps {
  title: string;
  subtitle?: string;
  icon?: IconType;
  actionText?: string;
  onAction?: () => void;
}

const EmptyEntityInfo = ({ title, subtitle, icon = MdInfoOutline, actionText, onAction }: EmptyEntityInfoProps) => {
  const bg = useColorModeValue("gray.50", "gray.700");
  const border = useColorModeValue("gray.300", "gray.600");
  const mainText = useColorModeValue("gray.600", "gray.200");
  const subText = useColorModeValue("gray.500", "gray.400");
  const iconColor = useColorModeValue("gray.500", "gray.400");

  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      border="1px solid"
      borderColor={border}
      borderRadius="lg"
      p={6}
      my={4}
      bg={bg}
    >
      <Icon as={icon} boxSize={8} color={iconColor} mb={3} />
      <Text fontSize="lg" fontWeight="medium" color={mainText} textAlign="center">
        {title}
      </Text>
      {subtitle && (
        <Text fontSize="sm" color={subText} mt={2} textAlign="center">
          {subtitle}
        </Text>
      )}
      {actionText && onAction && (
        <Button mt={4} onClick={onAction} colorScheme="blue">
          {actionText}
        </Button>
      )}
    </Flex>
  );
};

export default EmptyEntityInfo;
