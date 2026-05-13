import { Link } from "@chakra-ui/react";
import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

interface ResetEntityLinkProps<TForm> {
  to: string;
  resetForm: (form: Partial<TForm>) => void;
  resetEntity: (e: unknown) => void;
  formValue?: Partial<TForm>;
  children: ReactNode;
  color?: string;
}

const ResetEntityLink = <TForm,>({
  to,
  resetForm,
  resetEntity,
  formValue = {},
  children,
  color = "blue.500",
}: ResetEntityLinkProps<TForm>) => {
  const navigate = useNavigate();

  const handleClick = () => {
    resetForm(formValue);
    resetEntity({});
    navigate(to);
  };

  return (
    <Link as="button" onClick={handleClick} color={color}>
      {children}
    </Link>
  );
};

export default ResetEntityLink;
