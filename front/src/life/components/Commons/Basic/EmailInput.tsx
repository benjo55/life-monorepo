import { CheckIcon, WarningIcon } from "@chakra-ui/icons";
import {
  FormControl,
  FormErrorMessage,
  Input,
  InputGroup,
  InputRightElement,
} from "@chakra-ui/react";
import React, { useState } from "react";

interface EmailInputProps {
  label?: string;
  value?: string;
  onChange?: (email: string) => void;
}

const commonEmailDomains = [
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "orange.fr",
  "sfr.fr",
  "free.fr",
  "laposte.net",
  "apicil.com",
];

const suggestDomain = (email: string): string | null => {
  const parts = email.split("@");
  if (parts.length !== 2) return null;

  const enteredDomain = parts[1].toLowerCase();
  const suggestedDomain = commonEmailDomains.find((domain) =>
    domain.startsWith(enteredDomain)
  );

  return suggestedDomain && suggestedDomain !== enteredDomain
    ? suggestedDomain
    : null;
};

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const EmailInput: React.FC<EmailInputProps> = ({ value = "", onChange }) => {
  const [email, setEmail] = useState(value);
  const [isTouched, setIsTouched] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    if (onChange) onChange(newEmail);
  };

  const handleBlur = () => setIsTouched(true);

  const emailValid = isValidEmail(email);
  const suggestedDomain = suggestDomain(email);

  return (
    <FormControl isInvalid={isTouched && !emailValid}>
      <InputGroup>
        <Input
          type="email"
          value={email}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="exemple@domaine.com"
        />
        <InputRightElement>
          {isTouched &&
            email &&
            (emailValid ? (
              <CheckIcon color="green.500" />
            ) : (
              <WarningIcon color="red.500" />
            ))}
        </InputRightElement>
      </InputGroup>
      {isTouched && !emailValid && (
        <FormErrorMessage>Email invalide.</FormErrorMessage>
      )}
      {isTouched && suggestedDomain && email.includes("@") && (
        <FormErrorMessage>
          Vouliez-vous dire {email.split("@")[0]}@{suggestedDomain} ?
        </FormErrorMessage>
      )}
    </FormControl>
  );
};

export default EmailInput;
