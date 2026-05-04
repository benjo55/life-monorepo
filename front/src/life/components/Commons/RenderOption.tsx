import { Card, CardBody, Heading, HStack, Image, Text } from "@chakra-ui/react";
import photoPerson from "../../../assets/images/photoPerson.jpg";

interface RenderOptionProps {
  title: string;
  content: string;
}

const RenderOption = ({ title, content }: RenderOptionProps) => {
  return (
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
          <Heading size="sm">{title}</Heading>
          <Text>{content}</Text>
        </HStack>
      </CardBody>
    </Card>
  );
};

export default RenderOption;
