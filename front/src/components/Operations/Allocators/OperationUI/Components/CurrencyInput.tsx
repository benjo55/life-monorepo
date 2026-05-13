import { Input, InputProps } from "@chakra-ui/react";
import { useEffect, useState } from "react";

interface CurrencyInputProps extends Omit<InputProps, "value" | "onChange"> {
  value?: number;
  onChangeValue?: (value: number) => void;
}

/* ===============================
   FORMAT FR
=============================== */

const formatFR = (n: number) => {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
};

const parseFR = (str: string): number => {
  if (!str) return 0;

  // supprime espaces + remplace virgule
  const normalized = str.replace(/\s/g, "").replace(",", ".");
  const parsed = Number(normalized);

  return isNaN(parsed) ? 0 : parsed;
};

/* ===============================
   COMPONENT
=============================== */

const CurrencyInput: React.FC<CurrencyInputProps> = ({
  value,
  onChangeValue,
  ...props
}) => {
  const [display, setDisplay] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);

  /* ===============================
     SYNC EXTERNE → INPUT
  =============================== */
  useEffect(() => {
    if (isEditing) return;

    if (!value) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDisplay("");
    } else {
      setDisplay(formatFR(value));
    }
  }, [value, isEditing]);

  /* ===============================
     SAISIE UTILISATEUR
  =============================== */
  const handleChange = (raw: string) => {
    setIsEditing(true);

    // autorise chiffres + virgule + espace
    if (!/^[\d\s,]*$/.test(raw)) return;

    setDisplay(raw);
  };

  /* ===============================
     COMMIT
  =============================== */
  const commit = () => {
    setIsEditing(false);

    const parsed = parseFR(display);

    if (!parsed) {
      setDisplay("");
      onChangeValue?.(0);
      return;
    }

    setDisplay(formatFR(parsed));
    onChangeValue?.(parsed);
  };

  return (
    <Input
      {...props}
      value={display}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          commit();
          (e.target as HTMLInputElement).blur();
        }
      }}
      inputMode="decimal"
    />
  );
};

export default CurrencyInput;
