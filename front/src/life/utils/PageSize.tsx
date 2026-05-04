import { HStack, Select, Text } from "@chakra-ui/react";
import useQueryStore from "../storeQuery";

const PageSize = () => {
  const pageSizes = [2, 4, 6, 8, 10, 15, 20, 30, 50];
  const pageSize = useQueryStore((s) => s.query.pageSize);
  const setPageSize = useQueryStore((s) => s.setPageSize);

  return (
    <>
      <HStack alignContent={"stretch"}>
        <Text whiteSpace="nowrap">Taille Page</Text>
        <Select
          id="select"
          size="md"
          value={pageSize?.toString()}
          onChange={(event) => setPageSize(parseInt(event.target.value))}
        >
          {pageSizes.map((p) => (
            <option defaultValue={pageSize} key={p} value={p.toString()}>
              {p}
            </option>
          ))}
        </Select>
      </HStack>
    </>
  );
};

export default PageSize;
