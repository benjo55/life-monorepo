import {
  calculateAgeWithMonths,
  convertToDatetimeLocalFormat,
} from "../../../common/functions/functions";
import { Pays } from "../../datas/dataPays";
import { PersonForm } from "../../datas/dataPersons";
import { roles } from "../../entities/enums/roles";
import Person from "../../entities/Person";
import {
  formatDateTimeFr,
  formatPhoneNumber,
  parseObject,
} from "../../functions/functions";
import { roleStatusRules } from "../../schemas/schemaPerson";
import { Action } from "../../services/constants";
import FullAddressPopover from "../Commons/FullAddressDetails";
import { FormProps } from "../Commons/interfaces";

export const generatePersonFieldsRead = (
  entity: Person,
): FormProps["fields"] => [
  {
    id: "firstName",
    label: "Prénom",
    value: entity.firstName,
    group: "🌈 Etat civil",
  },
  {
    id: "lastName",
    label: "Nom",
    value: entity.lastName,
    group: "🌈 Etat civil",
  },
  {
    id: "birthDate",
    label: "Date de naissance",
    value: formatDateTimeFr(entity.birthDate) || "",
    group: "🌈 Etat civil",
  },
  {
    id: "birthCountry",
    label: "Pays naissance",
    value: entity.birthCountry,
    type: "select",
    items: Pays.map((c) => c.country),
    group: "🌈 Etat civil",
  },
  {
    id: "birthCity",
    label: "Ville de naissance",
    type: "react",
    value: entity.birthCity ? (
      <FullAddressPopover address={entity.birthCity}>
        {parseObject(entity.birthCity)?.properties?.label ||
          "❌ Aucune adresse"}
      </FullAddressPopover>
    ) : (
      "❌ Aucune adresse"
    ),
    group: "🌈 Etat civil",
  },
  {
    id: "calculatedAge",
    label: "Age",
    value: String(calculateAgeWithMonths(entity.birthDate)),
    type: "number",
    group: "🌈 Etat civil",
  },
  {
    id: "sex",
    label: "Sexe",
    value: entity.sex,
    type: "radio",
    items: ["Homme", "Femme", "Non binaire"],
    group: "🌈 Etat civil",
  },
  {
    id: "role",
    label: "Rôle",
    value: entity.role,
    group: "🌟 Rôle Fonctionnel",
  },
  {
    id: "status",
    label: "Statut",
    value: entity.status,
    group: "🌟 Rôle Fonctionnel",
  },
  {
    id: "phoneNumber",
    label: "Téléphone",
    value: formatPhoneNumber(entity.phoneNumber || ""),
    group: "📞 Contact",
  },
  {
    id: "email1",
    label: "Email 1",
    name: "email1",
    value: entity.email1,
    group: "📞 Contact",
  },
  {
    id: "email2",
    label: "Email 2",
    name: "email2",
    value: entity.email2,
    group: "📞 Contact",
  },
  {
    id: "contractsNumber",
    label: "Nombre de contrats",
    value:
      entity.contracts && entity.contracts.length > 0
        ? `${entity.contracts.length} contrat(s)`
        : "Aucun contrat",
  },
  {
    id: "taxAddress",
    label: "Adresse fiscale",
    type: "react",
    value: entity.taxAddress ? (
      <FullAddressPopover address={entity.taxAddress}>
        {parseObject(entity.taxAddress)?.properties?.label ||
          "❌ Aucune adresse"}
      </FullAddressPopover>
    ) : (
      "❌ Aucune adresse"
    ),
    group: "🏠 Adresse",
  },
  {
    id: "postalAddress",
    label: "Adresse postale",
    type: "react",
    value: entity.postalAddress ? (
      <FullAddressPopover address={entity.postalAddress}>
        {parseObject(entity.postalAddress)?.properties?.label ||
          "Non spécifiée"}
      </FullAddressPopover>
    ) : (
      "Non spécifiée"
    ),
    group: "🏠 Adresse",
  },
];

export const generatePersonFieldsEdit = (
  entityForm: PersonForm,
  isSameAddress: boolean,
  action: Action,
  handleCheckboxChange: (values: string[]) => void,
): FormProps["fields"] => [
  {
    id: "firstName",
    label: "Prénom",
    placeholder: "Prénom",
    value: entityForm.firstName,
    group: "1. 🌈 Etat civil",
  },
  {
    id: "lastName",
    label: "Nom",
    placeholder: "Nom",
    value: entityForm.lastName,
    group: "1. 🌈 Etat civil",
  },
  {
    id: "birthDate",
    label: "Date de naissance",
    placeholder: "Date de naissance",
    value:
      entityForm.birthDate instanceof Date
        ? entityForm.birthDate.toISOString().slice(0, 16)
        : convertToDatetimeLocalFormat(entityForm.birthDate),
    type: "datetime-local",
    group: "1. 🌈 Etat civil",
  },
  {
    id: "birthCountry",
    label: "Pays naissance",
    placeholder: "Choisir le pays",
    value: entityForm.birthCountry,
    type: "select",
    items: Pays.map((c) => c.country),
    group: "1. 🌈 Etat civil",
    description: "Sélectionner le pays de naissance",
    descriptionVariant: "info",
  },
  {
    id: "sex",
    label: "Sexe",
    type: "radio",
    value: entityForm.sex,
    items: ["Homme", "Femme", "Non binaire"],
    group: "1. 🌈 Etat civil",
  },
  {
    id: "role",
    label: "Rôle",
    type: "radio",
    disabled: action === Action.CreateFromBeneficiaryClause,
    value:
      action === Action.CreateFromBeneficiaryClause
        ? roles.beneficiary
        : entityForm.role,
    items: Object.values(roles).sort((a, b) =>
      a.localeCompare(b, "fr", { ignorePunctuation: true }),
    ),
    group: "🌟 Rôle Fonctionnel",
  },
  {
    id: "status",
    label: "Statut",
    type: "radio",
    value: entityForm.status,
    items:
      entityForm.role && roleStatusRules[entityForm.role]
        ? roleStatusRules[entityForm.role].sort((a, b) =>
            a.localeCompare(b, "fr", { ignorePunctuation: true }),
          )
        : [],
    group: "🌟 Rôle Fonctionnel",
  },
  {
    id: "email1",
    label: "Email 1",
    placeholder: "Email 1",
    type: "email",
    value: entityForm.email1,
    group: "2. 📞 Contact",
  },
  {
    id: "email2",
    label: "Email 2",
    placeholder: "Email 2",
    type: "email",
    value: entityForm.email2,
    group: "2. 📞 Contact",
  },
  {
    id: "phoneNumber",
    label: "Téléphone",
    placeholder: "Téléphone",
    type: "phone",
    value: entityForm.phoneNumber,
    group: "2. 📞 Contact",
  },
  {
    id: "birthCity",
    label: "Ville de naissance",
    placeholder: "Ville de naissance",
    type: "addressGeoJSON",
    value: parseObject(entityForm.birthCity),
    group: "1. 🌈 Etat civil",
  },

  {
    id: "taxAddress",
    label: "Adresse fiscale",
    placeholder: "Adresse fiscale",
    type: "addressGeoJSON",
    value: parseObject(entityForm.taxAddress), // 🔥 Utilisation correcte
    group: "🏠 Adresse",
  },
  {
    id: "postalAddress",
    label: "Adresse postale",
    placeholder: "Adresse postale",
    hidden: isSameAddress,
    type: "addressGeoJSON",
    value: isSameAddress
      ? parseObject(entityForm.taxAddress)
      : parseObject(entityForm.postalAddress), // 🔥 Convertit en objet GeoJSONFeature
    group: "🏠 Adresse",
  },
  {
    id: "sameAddressCheckbox",
    label: "Adresses identiques ?",
    type: "checkbox",
    value: isSameAddress,
    items: ["Identiques"],
    onChangeCheck: handleCheckboxChange,
    group: "🏠 Adresse",
  },
];
