import {
  Button,
  HStack,
  Heading,
  Input,
  InputGroup,
  InputLeftAddon,
  Select,
  Stack,
} from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import categories from "../../entities/categories";
import schemaOperation from "../../entities/schemaOperation";

export type OperationForm = z.infer<typeof schemaOperation>;

interface Props {
  onSubmit: (data: OperationForm) => void;
}

const OperationsForm = ({ onSubmit }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OperationForm>({ resolver: zodResolver(schemaOperation) });

  return (
    <>
      <Heading as="h3" mb={2} size="md">
        Saisir une opération
      </Heading>
      <form
        onSubmit={handleSubmit((data) => {
          onSubmit(data);
          reset();
        })}
      >
        <Stack spacing={2}>
          <InputGroup>
            <InputLeftAddon width={"25%"}>Description</InputLeftAddon>
            <Input
              {...register("descriptionOperation")}
              id="descriptionOperation"
              type="text"
              placeholder="Description de l'opération"
            />
          </InputGroup>
          {errors.descriptionOperation && (
            <Heading as="h5" color={"Red"} size={"xs"}>
              {errors.descriptionOperation.message}
            </Heading>
          )}
          <InputGroup>
            <InputLeftAddon width={"25%"}>Date</InputLeftAddon>
            <Input
              {...register("dateOperation")}
              id="dateOperation"
              type="date"
            />
          </InputGroup>
          {errors.dateOperation && (
            <Heading as="h5" color={"Red"} size={"xs"}>
              {errors.dateOperation.message}
            </Heading>
          )}
          <InputGroup>
            <InputLeftAddon width={"25%"}>Montant</InputLeftAddon>
            <Input
              {...register("montantOperation", { valueAsNumber: true })}
              id="montantOperation"
              type="number"
              placeholder="Montant de l'opération"
              fontWeight={600}
            />
          </InputGroup>
          {errors.montantOperation && (
            <Heading as="h5" color={"Red"} size={"xs"}>
              {errors.montantOperation.message}
            </Heading>
          )}{" "}
          */
          <HStack>
            <label htmlFor="categorieOperation">Catégorie</label>
            <Select {...register("categorieOperation")} id="categorieOperation">
              <option value=""></option>
              {(Object.keys(categories) as Array<keyof typeof categories>).map(
                (categorie) => (
                  <option key={categorie} value={categories[categorie]}>
                    {categories[categorie]}
                  </option>
                )
              )}
            </Select>
            {errors.categorieOperation && (
              <Heading color={"Red"} as="h5" size={"xs"}>
                {errors.categorieOperation.message}
              </Heading>
            )}
          </HStack>
          <Button size={"sm"} type="submit" w="full" colorScheme="blue">
            Ajouter Opération
          </Button>
        </Stack>
      </form>
    </>
  );
};

export default OperationsForm;
