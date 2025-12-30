import { Badge, useColorModeValue } from "@chakra-ui/react";
import { IoIosMan, IoIosWoman } from "react-icons/io";
import { PiGenderNonbinary } from "react-icons/pi";

type Gender = "Homme" | "Femme" | string; // Permet d'ajouter d'autres valeurs si nécessaire

interface Props {
  sexe: Gender;
}

const IconSexe = ({ sexe }: Props) => {
  const colorMap: Record<Gender, string> = {
    Homme: useColorModeValue("red.100", "red.500"),
    Femme: useColorModeValue("green.100", "green.500"),
    default: useColorModeValue("blue.100", "blue.500"),
  };

  const iconMap: Record<Gender, React.ReactElement> = {
    Homme: <IoIosMan size={20} />,
    Femme: <IoIosWoman size={20} />,
    default: <PiGenderNonbinary size={20} />,
  };

  const color = colorMap[sexe] || colorMap.default;
  const icon = iconMap[sexe] || iconMap.default;

  return (
    <Badge fontSize="14px" px={2} borderRadius="4px" backgroundColor={color}>
      {icon}
    </Badge>
  );
};

export default IconSexe;
