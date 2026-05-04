import { HStack, Heading, Select } from "@chakra-ui/react";
import categories from "../../entities/categories";

interface Props {
  onSelectCategory: (category: string) => void;
}
const OperationFilter = ({ onSelectCategory }: Props) => {
  return (
    <>
      <HStack>
        <Heading as="h2" size={"md"} padding={2}>
          Filtrer les opérations par catégorie
        </Heading>
        <Select onChange={(event) => onSelectCategory(event.target.value)}>
          <option value="">Toutes catégories</option>
          {(Object.keys(categories) as Array<keyof typeof categories>).map(
            (categorie) => (
              <option key={categorie} value={categories[categorie]}>
                {categories[categorie]}
              </option>
            )
          )}
        </Select>
      </HStack>
    </>
  );
};

export default OperationFilter;
