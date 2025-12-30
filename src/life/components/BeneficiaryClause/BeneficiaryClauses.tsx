import {
  Grid,
  GridItem,
  HStack,
  Popover,
  PopoverArrow,
  PopoverBody,
  PopoverCloseButton,
  PopoverContent,
  PopoverHeader,
  PopoverTrigger,
  Text,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { BeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
import BeneficiaryClause from "../../entities/BeneficiaryClause"; // <- Type complet
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";
import { baseLife, CACHE_KEYS, ENDPOINTS } from "../../services/constants";
import { useBeneficiaryClauseStore, usePersonStore } from "../../storeEntity";
import EntityGrid from "../Commons/EntityGrid";

const BeneficiaryClauses = () => {
  usePreservedQueryReset();
  const { setEntityId, setEntity } = usePersonStore();
  const navigate = useNavigate();

  const renderBeneficiariesInfo = (
    clause: BeneficiaryClause,
    isGridView: boolean
  ) => {
    const handleNavigation = (
      personId: number,
      firstName: string,
      lastName: string
    ) => {
      setEntityId(0);
      setEntity({ id: personId, firstName, lastName } as any);
      navigate(`/persons/${personId}`);
    };

    const isNominative = clause.clauseType === "Nominative";
    const beneficiaries = clause.beneficiaries ?? [];

    return (
      <HStack spacing={2}>
        {isNominative &&
          (beneficiaries.length > 0 ? (
            <Popover trigger="hover" placement="bottom-start">
              <PopoverTrigger>
                <Text
                  as="span"
                  color="blue.500"
                  fontSize={isGridView ? "xl" : "md"}
                  fontWeight="bold"
                  textDecoration="underline"
                  cursor="pointer"
                >
                  {beneficiaries.length} bénéficiaire
                  {beneficiaries.length > 1 ? "s" : ""}
                </Text>
              </PopoverTrigger>
              <PopoverContent
                maxWidth="350px"
                maxHeight={beneficiaries.length > 10 ? "300px" : "auto"}
                overflowY={beneficiaries.length > 10 ? "auto" : "visible"}
                zIndex="popover"
              >
                <PopoverArrow />
                <PopoverCloseButton />
                <PopoverHeader>Liste des bénéficiaires</PopoverHeader>
                <PopoverBody paddingRight="10px">
                  <Grid
                    templateColumns={`repeat(${
                      beneficiaries.length > 10 ? 2 : 1
                    }, 1fr)`}
                    gap={2}
                  >
                    {beneficiaries.map((b: any, index: number) => (
                      <GridItem key={index}>
                        <Text
                          as="span"
                          color="teal.500"
                          textDecoration="underline"
                          cursor="pointer"
                          onClick={() =>
                            handleNavigation(
                              b.personId,
                              // Prend d'abord b.firstName/b.lastName, sinon b.person?.firstName
                              b.firstName ?? b.person?.firstName ?? "",
                              b.lastName ?? b.person?.lastName ?? ""
                            )
                          }
                        >
                          {b.firstName ?? b.person?.firstName ?? ""}{" "}
                          {b.lastName ?? b.person?.lastName ?? ""} (
                          {b.percentage}%)
                        </Text>
                      </GridItem>
                    ))}
                  </Grid>
                </PopoverBody>
              </PopoverContent>
            </Popover>
          ) : (
            <Text as="span" color="gray.500" fontSize="md" fontWeight="bold">
              Aucun bénéficiaire
            </Text>
          ))}
      </HStack>
    );
  };

  return (
    <EntityGrid<BeneficiaryClause, BeneficiaryClauseForm>
      path={baseLife}
      endpoint={ENDPOINTS.BENEFICIARYCLAUSES}
      cacheKey={CACHE_KEYS.BENEFICIARYCLAUSES}
      entityLabel="clause"
      store={useBeneficiaryClauseStore}
      renderAdditionalInfo={(beneficiaryClause) =>
        renderBeneficiariesInfo(beneficiaryClause, true)
      }
      customLabel={(entity: BeneficiaryClause) =>
        `Clause ${entity.clauseType} contrat ${entity.contractNumber}`
      }
    />
  );
};

export default BeneficiaryClauses;
