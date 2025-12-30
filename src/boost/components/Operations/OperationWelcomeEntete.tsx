import { Heading, List, ListIcon, ListItem } from "@chakra-ui/react";
import { MdCheckCircle } from "react-icons/md";

const OperationWelcomeEntete = () => {
  return (
    <>
      <Heading as="h3" p={2} size={"md"}>
        Hypothèses du simulateur et données de Collecte
      </Heading>
      <List spacing={1}>
        <ListItem>
          <ListIcon as={MdCheckCircle} color="white" />2 semestres de boost
        </ListItem>
        <ListItem>
          <ListIcon as={MdCheckCircle} color="white" />
          Taux différenciés entre les 2 semestres. Valeurs par défaut : 2,5% au
          S1, 2% au S2
        </ListItem>
        <ListItem>
          <ListIcon as={MdCheckCircle} color="white" />
          Les rachats du S2 viennent d'abord se déduire de la collecte du S1
          puis S2
        </ListItem>
      </List>
    </>
  );
};

export default OperationWelcomeEntete;
