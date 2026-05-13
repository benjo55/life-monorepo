import { Card, CardBody, HStack, Heading, Image, Text } from "@chakra-ui/react";
import photoPerson from "../../assets/images/photoPerson.jpg";

const RenderOption = (items: string[]) => (
  <Card
    direction={{ base: "column", sm: "row" }}
    overflow="hidden"
    variant="outline"
  >
    <Image
      objectFit="cover"
      maxW={{ base: "50px", sm: "50px" }}
      src={photoPerson}
      alt="Enveloppe produit"
    />
    <CardBody>
      <HStack>
        <Heading size="sm">{items[0]} </Heading>
        <Text>{items.map((item) => item)}</Text>
      </HStack>
    </CardBody>
  </Card>
);

export default RenderOption;
