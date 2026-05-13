import { Card, CardProps, useColorModeValue } from "@chakra-ui/react";
import { motion } from "framer-motion";
import React from "react";

export interface GlassCardProps extends CardProps {
  children: React.ReactNode;
  hoverScale?: number;
}

const MotionDiv = motion.create("div");

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  hoverScale = 1.07,
  ...props
}) => {
  const glassBg = useColorModeValue(
    "rgba(255,255,255,0.22)",
    "rgba(30,30,40,0.28)"
  );
  const glassBorder = useColorModeValue(
    "1px solid rgba(255,255,255,0.20)",
    "1px solid rgba(60,60,70,0.32)"
  );
  const hoverBg = useColorModeValue(
    "rgba(255,255,255,0.27)",
    "rgba(30,30,40,0.36)"
  );

  return (
    <MotionDiv
      style={{
        borderRadius: "1.5rem",
        width: "100%",
        maxWidth: "28rem",
        display: "flex",
        justifyContent: "center",
      }}
      whileHover={{
        scale: hoverScale,
        boxShadow: "0 16px 44px 0 rgba(31,38,135,0.19)",
      }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
    >
      <Card
        borderRadius="2xl"
        boxShadow="0 8px 32px 0 rgba(31,38,135,0.13)"
        bg={glassBg}
        border={glassBorder}
        backdropFilter="blur(10px) saturate(150%)"
        p={6}
        w="100%"
        maxW="28rem"
        alignItems="center"
        sx={{
          borderRadius: "1.5rem",
          transition: "box-shadow 0.18s, background 0.18s, transform 0.18s",
          _hover: {
            bg: hoverBg,
          },
        }}
        {...props}
      >
        {children}
      </Card>
    </MotionDiv>
  );
};

export default GlassCard;
