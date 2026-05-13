import { CloseIcon, Search2Icon } from "@chakra-ui/icons";
import {
  Divider,
  HStack,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
} from "@chakra-ui/react";
import { useRef } from "react";
import { BsSearch } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import useQueryStore from "../../storeQuery";

interface Props {
  endpoint: string;
}

const SearchInput = ({ endpoint }: Props) => {
  const ref = useRef<HTMLInputElement>(null);
  const setSearchText = useQueryStore((s) => s.setSearchText);
  const navigate = useNavigate();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (ref.current) {
          const value = ref.current.value;
          setSearchText(""); // ⚠️ Vide d'abord pour forcer une mise à jour
          setTimeout(() => {
            setSearchText(value);
            navigate(
              `${endpoint}?q=${encodeURIComponent(value)}&t=${Date.now()}`
            );
          }, 0);
        }
      }}
    >
      <InputGroup>
        <InputLeftElement children={<BsSearch />} />
        <Input
          id="inputSearch"
          w={400}
          ref={ref}
          placeholder="Recherche ..."
          variant={"filled"}
        />
        <InputRightElement
          children={
            <HStack spacing={1} mr={12}>
              <IconButton
                icon={<CloseIcon />}
                onClick={() => {
                  if (ref && ref.current) ref.current.value = "";
                  setSearchText("");
                }}
                aria-label="Effacer"
              />
              <Divider orientation="vertical" h={6} borderColor="darkgray" />
              <IconButton
                type="submit"
                colorScheme="gray"
                aria-label="Recherche"
                isRound={false}
                icon={<Search2Icon />}
              />
            </HStack>
          }
        />
      </InputGroup>
    </form>
  );
};

export default SearchInput;
