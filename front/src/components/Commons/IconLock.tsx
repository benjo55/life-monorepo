import { Tooltip, useColorModeValue } from "@chakra-ui/react";
import { MdLock, MdLockOpen } from "react-icons/md";

interface IconLockProps {
  locked: boolean;
  lockedLabel?: string;
  unlockedLabel?: string;
}

const IconLock = ({
  locked,
  lockedLabel = "Objet verrouillé",
  unlockedLabel = "Objet déverrouillé",
}: IconLockProps) => {
  const lockedColor = useColorModeValue("red.400", "red.500");
  const unlockedColor = useColorModeValue("green.400", "green.500");
  const color = locked ? lockedColor : unlockedColor;

  return (
    <Tooltip label={locked ? lockedLabel : unlockedLabel}>
      <span style={{ color }}>
        {locked ? <MdLock size={24} /> : <MdLockOpen size={24} />}
      </span>
    </Tooltip>
  );
};

export default IconLock;
