import {
  Card,
  CardBody,
  CardHeader,
  SimpleGrid,
  Text,
  Image,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import CardContainer from "../components/Commons/Basic/CardContainer";
import itemPhoto from "../../assets/images/photoSettings.jpg";
import { ENDPOINTS, CACHE_KEYS } from "../services/constants";
import useInfiniteEntities from "../hooks/useInfiniteEntities";

const SettingsPage = () => {
  const navigate = useNavigate();

  // ---------------------------------------------------
  // ⚙️ Préchargement silencieux avec useInfiniteEntities
  // ---------------------------------------------------
  useInfiniteEntities({
    cacheKey: CACHE_KEYS.PERSONS,
    endpoint: ENDPOINTS.PERSONS,
  });
  useInfiniteEntities({
    cacheKey: CACHE_KEYS.CONTRACTS,
    endpoint: ENDPOINTS.CONTRACTS,
  });
  useInfiniteEntities({
    cacheKey: CACHE_KEYS.BRANDS,
    endpoint: ENDPOINTS.BRANDS,
  });
  // ---------------------------------------------------

  const routeMap: { [key: string]: string } = {
    "Enveloppes produits": `/${ENDPOINTS.PRODUCTS}`,
    "Réseaux de vente": `/${ENDPOINTS.BRANDS}`,
    Contrats: `/${ENDPOINTS.CONTRACTS}`,
    "Marques distributrices": `/${ENDPOINTS.BRANDS}`,
    Assureurs: `/${ENDPOINTS.INSURERS}`,
  };

  return (
    <SimpleGrid columns={{ sm: 1, md: 2, lg: 3, xl: 4 }} spacing={2} mx={10}>
      {Object.keys(routeMap).map((item) => (
        <CardContainer
          key={item}
          onClick={() => navigate(routeMap[item] || "/")}
        >
          <Card
            cursor="pointer"
            _hover={{ transform: "scale(1.05)", transition: "0.2s" }}
          >
            <CardHeader>
              <Image src={itemPhoto} />
            </CardHeader>
            <CardBody>
              <Text color="blue.400" fontSize="lg" fontWeight="800">
                {item}
              </Text>
            </CardBody>
          </Card>
        </CardContainer>
      ))}
    </SimpleGrid>
  );
};

export default SettingsPage;
