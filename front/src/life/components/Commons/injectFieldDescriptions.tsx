import React from "react";
import { Field } from "./interfaces"; // Assure-toi que le chemin est correct

// 🔍 Descriptions centralisées pour chaque fieldId
export const fieldDescriptions: Record<string, React.ReactNode> = {
  clauseType: (
    <>
      <strong>Type de clause :</strong> détermine la logique d’attribution des
      bénéficiaires.
      <ul>
        <li>
          <em>Standard</em> : mon conjoint, mes enfants...
        </li>
        <li>
          <em>Nominative</em> : choix explicite des bénéficiaires
        </li>
      </ul>
    </>
  ),
  clauseName: <>Nom librement défini de la clause.</>,
  description: (
    <>
      <p>
        <strong>
          Voici mon texte descriptif. Il comporte plusieurs items :
        </strong>
      </p>
      <ul>
        <li>
          <strong>Item 1</strong>
        </li>
        <li>
          <strong>Item 2</strong>
        </li>
        <li>
          <strong>Item 3</strong>
        </li>
      </ul>
    </>
  ),
  contractId: <>Référence au contrat concerné.</>,
};

// 🔁 Injecte les descriptions dans les champs si absentes
export const injectFieldDescriptions = <T extends Field<any>[]>(
  fields: T
): T => {
  return fields.map((field) => ({
    ...field,
    description: field.description ?? fieldDescriptions[field.id] ?? undefined,
  })) as T;
};
