import { Heading } from "@chakra-ui/react";
import { useState } from "react";
import { dataPersonForm, PersonForm } from "../../life/datas/dataPersons";
import F3 from "./F3";

function App() {
  const [person, setEntity] = useState<PersonForm>(dataPersonForm);

  // console.log(Object.getOwnPropertyNames(person));
  // console.log(Object.values(person));

  return (
    <div>
      <Heading size={"sm"}>Formulaire #3</Heading>
      <F3<PersonForm> entity={person} onChange={setEntity} />
    </div>
  );
}

export default App;
