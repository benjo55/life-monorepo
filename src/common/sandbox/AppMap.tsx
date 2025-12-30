import React from "react";
import Map from "../../life/components/Commons/Basic/Map";
import CustomContainer from "../../life/components/Commons/Basic/CustomContainer";
import { Heading } from "@chakra-ui/react";

const App: React.FC = () => {
  return (
    <CustomContainer>
      <Heading as={"h2"} p={5}>
        Carte avec coordonnées
      </Heading>
      <Map latitude={48.8566} longitude={2.3522} /> {/* Coordonnées de Paris */}
    </CustomContainer>
  );
};

export default App;
