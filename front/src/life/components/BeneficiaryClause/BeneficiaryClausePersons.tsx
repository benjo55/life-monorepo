import { Button, Link, List, ListItem, Tooltip } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { MdSystemUpdateAlt } from "react-icons/md";
import { Link as ReactRouterLink, useNavigate } from "react-router-dom";
import CustomContainer from "../Commons/Basic/CustomContainer";
import HeaderContainer from "../Commons/Basic/HeaderContainer";
import { BeneficiaryClausePerson } from "../../entities/BeneficiaryClausePerson";
import Person from "../../entities/Person";
import { useBeneficiaryClauseStore, usePersonStore } from "../../storeEntity";

const BeneficiaryClausePersons = () => {
  const { entity, entityForm } = useBeneficiaryClauseStore();
  const {
    setEntityId: setPersonId,
    setEntity: setPerson,
    setEntityForm: setPersonForm,
  } = usePersonStore();

  const navigate = useNavigate();

  const [displayedBeneficiaries, setDisplayedBeneficiaries] = useState<
    BeneficiaryClausePerson[]
  >([]);

  useEffect(() => {
    const rawBeneficiaries = Array.isArray(entity?.beneficiaries)
      ? entity.beneficiaries
      : [];

    const enriched = rawBeneficiaries.map((b) => {
      const withPerson = Array.isArray(entityForm?.beneficiaries)
        ? entityForm.beneficiaries.find((eb) => eb.personId === b.personId)
        : undefined;
      return { ...b, person: withPerson?.person ?? b.person };
    });

    setDisplayedBeneficiaries(enriched);
  }, [entity?.beneficiaries, entityForm?.beneficiaries]);

  const handleUpdate = (person: Person) => {
    setPersonId(person.id);
    setPerson(person);
    setPersonForm({
      ...person,
    });
    navigate(`/persons/${person.id}`);
  };

  return (
    <>
      {displayedBeneficiaries.length > 0 && (
        <CustomContainer>
          <HeaderContainer
            heading={`${displayedBeneficiaries.length} bénéficiaire${
              displayedBeneficiaries.length > 1 ? "s" : ""
            }`}
          />
          <List spacing={3}>
            {displayedBeneficiaries.map((beneficiary) => {
              const person = beneficiary.person;
              return (
                <ListItem
                  key={beneficiary.personId}
                  _hover={{ bg: "gray.100", cursor: "pointer" }}
                >
                  {person ? (
                    <>
                      <Tooltip hasArrow label="Mettre à jour" bg="blue.600">
                        <Button
                          p={1}
                          size="32px"
                          onClick={() => handleUpdate(person)}
                        >
                          <MdSystemUpdateAlt size="32px" />
                        </Button>
                      </Tooltip>
                      <Link
                        as={ReactRouterLink}
                        to={`/beneficiaryClauses/${beneficiary.clauseId}/${beneficiary.personId}`}
                        p={2}
                        color="inherit"
                        _hover={{
                          textDecoration: "underline",
                          color: "blue.500",
                        }}
                      >
                        {person.firstName} {person.lastName} -{" "}
                        {beneficiary.percentage}%
                      </Link>
                    </>
                  ) : (
                    <span style={{ paddingLeft: "1rem", color: "gray" }}>
                      Bénéficiaire inconnu - {beneficiary.percentage}%
                    </span>
                  )}
                </ListItem>
              );
            })}
          </List>
        </CustomContainer>
      )}
    </>
  );
};

export default BeneficiaryClausePersons;
