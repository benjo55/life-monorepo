import { AbsoluteCenter, Box, Divider, Heading } from "@chakra-ui/react";

interface Props {
  heading: string;
}
const HeaderContainer = ({ heading }: Props) => {
  return (
    <>
      <Heading size={"lg"} p={2}>
        {heading}
      </Heading>
      <Box position="relative" p={2}>
        <Divider />
        <AbsoluteCenter px="4">Informations</AbsoluteCenter>
      </Box>
    </>
  );
};

export default HeaderContainer;
