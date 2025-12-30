import { dateFrench } from "../../../common/functions/functions";
import Contract from "../../entities/Contract";
import { getCityLabelFromGeoJSON } from "../../functions/functions";

/**
 * Retourne un label standardisé pour l'affichage d'un contrat avec infos personne.
 * Exemple : ADER-00001 - Mon Contrat - Personne : Jean Dupont - naissance le 12/03/1980 à Paris
 */
export function getContractPersonLabel(contract: Contract): string {
  const firstName = contract.person?.firstName ?? "";
  const lastName = contract.person?.lastName ?? "";
  const birthDate = contract.person?.birthDate
    ? dateFrench(contract.person.birthDate)
    : "?";
  const birthCity = contract.person?.birthCity
    ? getCityLabelFromGeoJSON(contract.person.birthCity)
    : "?";

  return `${contract.contractNumber} - ${contract.contractLabel} - Personne : ${firstName} ${lastName} - naissance le ${birthDate} à ${birthCity}`;
}
