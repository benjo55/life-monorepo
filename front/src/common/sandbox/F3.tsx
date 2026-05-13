import {
  Button,
  HStack,
  Input,
  InputGroup,
  InputLeftAddon,
} from "@chakra-ui/react";
import { capitalizeFirstLetter } from "../functions/functions";

type Entity = {
  [key: string]: unknown;
};

type FormProps<T> = {
  entity: T;
  onChange: (entity: T) => void;
};

function F3<T extends Entity>({ entity, onChange }: FormProps<T>) {
  const handleChange = (key: keyof T, value: unknown) => {
    onChange({ ...entity, [key]: value });
  };

  const getPropertyType = (obj: Entity, key: string): string => {
    const value = obj[key];
    return value instanceof Date ? "date" : typeof value;
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        function getPropertyValues<TObj extends Entity>(obj: TObj): unknown[] {
          return Object.keys(obj).map((key) => obj[key]);
        }

        const propertyTypes = Object.keys(entity).map((key) => {
          const value = entity[key as keyof typeof entity];
          return value instanceof Date ? "date" : typeof value;
        });

        console.log("Submitted");
        console.log(Object.getOwnPropertyNames(entity));
        console.log(getPropertyValues(entity));
        console.log(propertyTypes);
      }}
    >
      {Object.keys(entity).map((key) => (
        <HStack key={key as string} my={1}>
          <InputGroup>
            <InputLeftAddon w={"20%"}>
              {capitalizeFirstLetter(key as string)}
            </InputLeftAddon>
            <Input
              type={getPropertyType(entity, key)}
              value={String(entity[key as keyof T] ?? "")}
              onChange={(e) => handleChange(key as keyof T, e.target.value)}
            />
          </InputGroup>
        </HStack>
      ))}
      <Button p={2} type="submit">
        Envoyer
      </Button>
    </form>
  );
}

export default F3;
