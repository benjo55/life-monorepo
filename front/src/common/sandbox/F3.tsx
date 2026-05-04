import {
  Button,
  HStack,
  Input,
  InputGroup,
  InputLeftAddon,
} from "@chakra-ui/react";
import { capitalizeFirstLetter } from "../functions/functions";

type Entity = {
  [key: string]: any;
};

type FormProps<T> = {
  entity: T;
  onChange: (entity: T) => void;
};

function F3<T>({ entity, onChange }: FormProps<T>) {
  const handleChange = (key: keyof T, value: any) => {
    onChange({ ...entity, [key]: value });
  };

  const getPropertyType = (entity: any, key: string): string => {
    const value = entity[key as keyof typeof entity];
    return value instanceof Date ? "date" : typeof value;
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        function getPropertyValues<T extends Entity>(entity: T): any[] {
          return Object.keys(entity as any).map((key) => entity[key]);
        }

        const propertyTypes = Object.keys(entity as any).map((key) => {
          const value = entity[key as keyof typeof entity];
          return value instanceof Date ? "date" : typeof value;
        });

        console.log("Submitted");
        console.log(Object.getOwnPropertyNames(entity));
        console.log(getPropertyValues(entity as any));
        console.log(propertyTypes);
      }}
    >
      {Object.keys(entity as any).map((key) => (
        <HStack key={key as string} my={1}>
          <InputGroup>
            <InputLeftAddon w={"20%"}>
              {capitalizeFirstLetter(key as string)}
            </InputLeftAddon>
            <Input
              type={getPropertyType(entity, key)}
              value={(entity as any)[key] as string}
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
