import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { PersonForm, dataPersonForm } from "../../datas/dataPersons";
import Person from "../../entities/Person";
import schemaPerson from "../../schemas/schemaPerson";
import { Action, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { usePersonStore } from "../../storeEntity";
import EntityCreate from "../Commons/EntityCreate";
import { generatePersonFieldsEdit } from "../Persons/PersonFieldsUtils";

interface CreateBeneficiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onBeneficiaryCreated: (newBeneficiary: any) => void;
}

const CreateBeneficiaryModal: React.FC<CreateBeneficiaryModalProps> = ({
  isOpen,
  onClose,
  onBeneficiaryCreated,
}) => {
  const store = usePersonStore();
  const { entityForm, setEntityForm } = store;
  const [isSameAddress, setIsSameAddress] = useState(true);

  // Assurez-vous que le rôle est toujours "Bénéficiaire"
  useEffect(() => {
    if (isOpen) {
      const newEntityForm: PersonForm = {
        ...dataPersonForm,
        role: "Bénéficiaire",
      };
      setEntityForm(newEntityForm);
    }
  }, [isOpen, setEntityForm]);

  const handleBeneficiaryCreated = (createdPerson: Person) => {
    console.log("🎯 Nouveau bénéficiaire ajouté :", createdPerson);

    if (!createdPerson.id || createdPerson.id === 0) {
      console.error("❌ ERREUR : ID de la personne non défini !");
      return;
    }

    // ✅ Créer un objet BeneficiaryClausePerson avec la personne créée
    const newBeneficiaryClausePerson = {
      id: 0,
      clauseId: null,
      personId: createdPerson.id,
      relationWithClause: "Bénéficiaire",
      person: createdPerson,
      createdDate: new Date(),
      updatedDate: new Date(),
      isNew: true, // ✅ pour le différencier
    };

    console.log(
      "📝 BeneficiaryClausePerson prêt à être ajouté :",
      newBeneficiaryClausePerson,
    );
    onBeneficiaryCreated(newBeneficiaryClausePerson);
    // ✅ Fermer immédiatement la modale
    onClose();
  };

  // Récupération des champs depuis PersonFieldsUtils.tsx
  const personFields = generatePersonFieldsEdit(
    entityForm,
    isSameAddress,
    Action.CreateFromBeneficiaryClause,
    (values: string[]) => setIsSameAddress(values.includes("Identiques")),
  );

  const formatEntity = (form: PersonForm): Person => ({
    id: 0,
    ...form,
    role: "Bénéficiaire",
    createdDate: new Date(),
    updatedDate: new Date(),
    locked: false,
    contracts: [],
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent maxW="90vw" maxH="80vh" my="5vh" overflowY="auto">
        <ModalHeader>Ajouter un nouveau bénéficiaire</ModalHeader>
        <ModalBody>
          <EntityCreate
            action={Action.CreateFromBeneficiaryClause}
            fields={{ fields: personFields }} // ✅ Utilisation des champs dynamiques
            entityName="Personne"
            endpoint={ENDPOINTS.PERSONS}
            cacheKey={CACHE_KEYS.PERSONS}
            dataForm={dataPersonForm}
            store={store}
            formatEntity={formatEntity}
            schema={schemaPerson}
            redirectPath="" // ✅ Pas de redirection après la création
            notifyMessage={(person) =>
              `✅ Bénéficiaire ajouté : ${person.firstName} ${person.lastName}`
            }
            onSuccess={handleBeneficiaryCreated} // ✅ Mise à jour de la liste des bénéficiaires
          />
        </ModalBody>
        <ModalFooter>
          <Button onClick={onClose} ml={3}>
            Fermer
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default CreateBeneficiaryModal;
