import { InsurerForm } from "../../datas/dataInsurers";
import Insurer from "../../entities/Insurer";
import { formatPhoneNumber, parseObject } from "../../functions/functions";
import FullAddressPopover from "../Commons/FullAddressDetails";
import { FormProps } from "../Commons/interfaces";

export const generateInsurerFieldsRead = (
  entity: Insurer
): FormProps["fields"] => [
  {
    id: "name",
    label: "Nom",
    value: entity.name,
    group: "🌈 Informations générales",
  },
  {
    id: "registrationNumber",
    label: "Numéro d'Immatriculation",
    value: entity.registrationNumber,
    group: "🌈 Informations générales",
  },
  {
    id: "foundedYear",
    label: "Année de Fondation",
    value: entity.foundedYear,
    type: "number",
    group: "🌈 Informations générales",
  },
  {
    id: "headQuarters",
    label: "Siège Social",
    type: "react",
    value: entity.headQuarters ? (
      <FullAddressPopover address={entity.headQuarters}>
        {parseObject(entity.headQuarters)?.properties?.label ||
          "❌ Aucune adresse"}
      </FullAddressPopover>
    ) : (
      "❌ Aucune adresse"
    ),
    group: "🏠 Adresse",
  },
  {
    id: "phoneNumber",
    label: "Numéro de Téléphone",
    value: formatPhoneNumber(entity.phoneNumber || ""),
    group: "📞 Contact",
  },
  {
    id: "email",
    label: "Email",
    name: "email",
    type: "email",
    value: entity.email,
    group: "📞 Contact",
  },
  {
    id: "postalAddress",
    label: "Adresse Postale",
    type: "react",
    value: entity.postalAddress ? (
      <FullAddressPopover address={entity.postalAddress}>
        {parseObject(entity.postalAddress)?.properties?.label ||
          "❌ Aucune adresse"}
      </FullAddressPopover>
    ) : (
      "❌ Aucune adresse"
    ),
    group: "🏠 Adresse",
  },
  {
    id: "webSite",
    label: "Site Web",
    value: entity.webSite,
    group: "🌍 Réseaux",
  },
  {
    id: "isActive",
    label: "Actif",
    value: entity.isActive,
  },
];

export const generateInsurerFieldsEdit = (
  entityForm: InsurerForm
): FormProps["fields"] => [
  {
    id: "name",
    label: "Nom",
    value: entityForm.name,
    group: "🌈 Informations générales",
  },
  {
    id: "registrationNumber",
    label: "Numéro d'Immatriculation",
    value: entityForm.registrationNumber,
    group: "🌈 Informations générales",
  },
  {
    id: "foundedYear",
    label: "Année de Fondation",
    value: entityForm.foundedYear,
    type: "number",
    group: "🌈 Informations générales",
  },
  {
    id: "headQuarters",
    label: "Siège Social",
    type: "addressGeoJSON",
    value: parseObject(entityForm.headQuarters),
    group: "🏠 Adresse",
  },
  {
    id: "phoneNumber",
    label: "Numéro de Téléphone",
    type: "phone",
    value: entityForm.phoneNumber,
    group: "📞 Contact",
  },
  {
    id: "email",
    label: "Email",
    type: "email",
    value: entityForm.email,
    group: "📞 Contact",
  },
  {
    id: "postalAddress",
    label: "Adresse Postale",
    type: "addressGeoJSON",
    value: parseObject(entityForm.postalAddress),
    group: "🏠 Adresse",
  },
  {
    id: "webSite",
    label: "Site Web",
    value: entityForm.webSite,
    group: "🌍 Réseaux",
  },
  {
    id: "isActive",
    label: "Actif",
    type: "radio",
    items: ["En activité", "Inactif"],
    value: entityForm.isActive,
  },
];
