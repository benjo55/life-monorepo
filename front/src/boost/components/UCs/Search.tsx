import { Input } from "@chakra-ui/react";
import CustomContainer from "../../../life/components/Commons/Basic/CustomContainer";

const Search = ({
  handleSearch,
}: {
  handleSearch: (value: string) => void;
}) => {
  return (
    <CustomContainer>
      <Input
        type="search"
        fontWeight={800}
        border={0}
        placeholder="Chercher une UC"
        onChange={(e) => handleSearch(e.target.value)} // ✅ Passe bien un string
      />
    </CustomContainer>
  );
};

export default Search;
