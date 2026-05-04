import { useState } from "react";
import { Button, Icon, Tooltip } from "@chakra-ui/react";
import { MdLock, MdLockOpen } from "react-icons/md";
import React from "react";

interface LockToggleProps {
  locked: boolean;
  onToggle: () => Promise<void>; // devient async pour le loading
  entityLabel?: string;
}

const LockToggle: React.FC<LockToggleProps> = ({
  locked,
  onToggle,
  entityLabel = "entité",
}) => {
  const [isLoading, setIsLoading] = useState(false);

  // Log pour debug
  console.log("🔑 [LockToggle] render: locked =", locked);

  const handleClick = async () => {
    setIsLoading(true);
    try {
      await onToggle();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Tooltip
      label={
        locked
          ? `${entityLabel} verrouillé(e)`
          : `${entityLabel} non verrouillé(e)`
      }
      hasArrow
      placement="top"
    >
      <span>
        <Button
          leftIcon={<Icon as={locked ? MdLock : MdLockOpen} />}
          colorScheme={locked ? "red" : "green"}
          onClick={handleClick}
          size="sm"
          variant="solid"
          aria-label={locked ? "Déverrouiller" : "Verrouiller"}
          isLoading={isLoading}
          disabled={isLoading}
        >
          {locked ? "Déverrouiller" : "Verrouiller"}
        </Button>
      </span>
    </Tooltip>
  );
};

export default LockToggle;
