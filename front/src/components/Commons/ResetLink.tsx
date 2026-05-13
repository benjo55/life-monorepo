import { Link as ChakraLink } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { ReactNode } from "react";

interface ResetLinkProps<TForm> {
  to: string;
  storeReset: (form: Partial<TForm>) => void;
  resetValue?: Partial<TForm>;
  children: ReactNode;
  color?: string;
}

const ResetLink = <TForm,>({
  to,
  storeReset,
  resetValue = {},
  children,
  color = "blue.500",
}: ResetLinkProps<TForm>) => {
  const navigate = useNavigate();

  const handleClick = () => {
    storeReset(resetValue);
    navigate(to);
  };

  return (
    <ChakraLink as="button" onClick={handleClick} color={color}>
      {children}
    </ChakraLink>
  );
};

export default ResetLink;
