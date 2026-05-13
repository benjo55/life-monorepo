import { Icon, Link, List, ListItem, Spinner } from "@chakra-ui/react";
import { MdPolicy } from "react-icons/md";
import CustomContainer from "../Commons/Basic/CustomContainer";
import HeaderContainer from "../Commons/Basic/HeaderContainer";
import { useBeneficiaryClausesByPerson } from "./useBeneficiaryClausesByPerson";
import { useBeneficiaryClauseStore, usePersonStore } from "../../storeEntity";
import EmptyEntityInfo from "../Commons/EmptyEntityInfo";
import { useNavigate } from "react-router-dom";

const PersonBeneficiaryClauses = () => {
  const { entity: person } = usePersonStore();
  const personId = person?.id;

  const { data, isLoading } = useBeneficiaryClausesByPerson(personId);
  const navigate = useNavigate();

  const rawData = Array.isArray(data) ? data : [];
  const filteredItems = rawData.filter((item) => item.personId === personId);

  const groupedClauses = Array.from(
    filteredItems.reduce((acc, curr) => {
      if (!acc.has(curr.clauseId)) {
        acc.set(curr.clauseId, {
          clauseId: curr.clauseId,
          total: curr.percentage,
        });
      } else {
        acc.get(curr.clauseId)!.total += curr.percentage;
      }
      return acc;
    }, new Map<number, { clauseId: number; total: number }>()),
  ).map(([, value]) => value); // transforme la Map en tableau de valeurs

  if (groupedClauses.length === 0) {
    return (
      <EmptyEntityInfo
        title="Cette personne n'est bénéficiaire d'aucune clause nominative"
        subtitle="Vous pouvez en créer une dans l’onglet « Clauses bénéficiaires » d’un contrat"
      />
    );
  }

  return (
    <CustomContainer>
      <HeaderContainer
        heading={`${groupedClauses.length} clause${
          groupedClauses.length > 1 ? "s" : ""
        } bénéficiaire${groupedClauses.length > 1 ? "s" : ""} nominative${
          groupedClauses.length > 1 ? "s" : ""
        } pour ${person?.firstName} ${person?.lastName}`}
      />

      {isLoading ? (
        <Spinner />
      ) : (
        <List spacing={2} mt={4}>
          {groupedClauses.map((clauseInfo) => (
            <ListItem key={clauseInfo.clauseId}>
              <Link
                as="button"
                color="blue.500"
                onClick={() => {
                  const { setEntity, setEntityId } =
                    useBeneficiaryClauseStore.getState();

                  setEntity({ id: clauseInfo.clauseId } as Parameters<
                    typeof setEntity
                  >[0]); // ⬅️ amorce le store avec l'id
                  setEntityId(0); // ⬅️ garantit le mode lecture seule
                  navigate(
                    `/persons/${person.id}/beneficiaryClauses/${clauseInfo.clauseId}`,
                  );
                }}
              >
                <Icon as={MdPolicy} mr={2} />
                Clause #{clauseInfo.clauseId} — {clauseInfo.total}%
              </Link>
            </ListItem>
          ))}
        </List>
      )}
    </CustomContainer>
  );
};

export default PersonBeneficiaryClauses;
