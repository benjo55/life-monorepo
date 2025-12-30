import { BrandForm } from "../../datas/dataBrands";
import Brand from "../../entities/Brand";
import { FormProps } from "../Commons/interfaces";

export const generateBrandFieldsRead = (
  entity: Brand,
  descriptions: Record<string, string> = {}
): FormProps["fields"] => [
  // IDENTITÉ
  {
    id: "brandCode",
    label: "Code Marque",
    placeholder: "Code Marque",
    value: entity.brandCode,
    description: descriptions["BrandCode"],
    descriptionVariant: "info",
    group: "Identité",
  },
  {
    id: "brandName",
    label: "Nom Marque",
    placeholder: "Nom Marque",
    value: entity.brandName,
    description: descriptions["BrandName"],
    descriptionVariant: "success",
    group: "Identité",
  },
  {
    id: "slogan",
    label: "Slogan",
    placeholder: "Slogan",
    value: entity.slogan,
    description: descriptions["Slogan"],
    group: "Identité",
  },
  {
    id: "description",
    label: "Description",
    placeholder: "Description de la marque",
    value: entity.description,
    description: descriptions["Description"],
    group: "Identité",
  },
  {
    id: "logoUrl",
    label: "Logo",
    placeholder: "URL du logo",
    value: entity.logoUrl,
    description: descriptions["LogoUrl"],
    group: "Identité",
  },

  // COORDONNÉES
  {
    id: "website",
    label: "Site web",
    placeholder: "URL du site web",
    value: entity.website,
    description: descriptions["Website"],
    group: "Coordonnées",
  },
  {
    id: "contactEmail",
    label: "Email contact",
    placeholder: "Email",
    value: entity.contactEmail,
    description: descriptions["ContactEmail"],
    group: "Coordonnées",
  },
  {
    id: "country",
    label: "Pays d’origine",
    placeholder: "Pays",
    value: entity.country,
    description: descriptions["Country"],
    group: "Coordonnées",
  },
  {
    id: "city",
    label: "Ville",
    placeholder: "Ville siège",
    value: entity.city,
    description: descriptions["City"],
    group: "Coordonnées",
  },
  {
    id: "foundedYear",
    label: "Année de création",
    placeholder: "Année",
    value: entity.foundedYear,
    description: descriptions["FoundedYear"],
    group: "Coordonnées",
  },
  {
    id: "founder",
    label: "Fondateur(s)",
    placeholder: "Fondateur",
    value: entity.founder,
    description: descriptions["Founder"],
    group: "Coordonnées",
  },

  // POSITIONNEMENT & ACTIVITÉ
  {
    id: "industry",
    label: "Secteur",
    placeholder: "Secteur",
    value: entity.industry,
    description: descriptions["Industry"],
    group: "Positionnement",
  },
  {
    id: "mainColor",
    label: "Couleur principale",
    placeholder: "Couleur",
    value: entity.mainColor,
    description: descriptions["MainColor"],
    group: "Positionnement",
  },
  {
    id: "parentGroup",
    label: "Groupe parent",
    placeholder: "Groupe parent",
    value: entity.parentGroup,
    description: descriptions["ParentGroup"],
    group: "Positionnement",
  },
  {
    id: "notes",
    label: "Notes",
    placeholder: "Notes internes",
    value: entity.notes,
    description: descriptions["Notes"],
    group: "Positionnement",
  },

  // RÉSEAUX SOCIAUX
  {
    id: "facebookUrl",
    label: "Facebook",
    placeholder: "Facebook URL",
    value: entity.facebookUrl,
    description: descriptions["FacebookUrl"],
    group: "Réseaux sociaux",
  },
  {
    id: "instagramUrl",
    label: "Instagram",
    placeholder: "Instagram URL",
    value: entity.instagramUrl,
    description: descriptions["InstagramUrl"],
    group: "Réseaux sociaux",
  },
  {
    id: "linkedInUrl",
    label: "LinkedIn",
    placeholder: "LinkedIn URL",
    value: entity.linkedInUrl,
    description: descriptions["LinkedInUrl"],
    group: "Réseaux sociaux",
  },

  // GESTION
  {
    id: "isActive",
    label: "Active ?",
    placeholder: "Statut",
    value: entity.isActive ? "Oui" : "Non",
    description: descriptions["IsActive"],
    group: "Gestion",
  },
];

export const generateBrandFieldsEdit = (
  entityForm: BrandForm,
  descriptions: Record<string, string> = {}
): FormProps["fields"] => [
  // IDENTITÉ
  {
    id: "brandCode",
    label: "Code Marque",
    placeholder: "Code Marque",
    value: entityForm.brandCode,
    description: descriptions["BrandCode"],
    descriptionVariant: "info",
    group: "Identité",
  },
  {
    id: "brandName",
    label: "Nom Marque",
    placeholder: "Nom Marque",
    value: entityForm.brandName,
    description: descriptions["BrandName"],
    descriptionVariant: "warning",
    group: "Identité",
  },
  {
    id: "slogan",
    label: "Slogan",
    placeholder: "Slogan",
    value: entityForm.slogan,
    description: descriptions["Slogan"],
    group: "Identité",
  },
  {
    id: "description",
    label: "Description",
    placeholder: "Description de la marque",
    value: entityForm.description,
    description: descriptions["Description"],
    group: "Identité",
  },
  {
    id: "logoUrl",
    label: "Logo",
    placeholder: "URL du logo",
    value: entityForm.logoUrl,
    description: descriptions["LogoUrl"],
    group: "Identité",
  },

  // COORDONNÉES
  {
    id: "website",
    label: "Site web",
    placeholder: "URL du site web",
    value: entityForm.website,
    description: descriptions["Website"],
    group: "Coordonnées",
  },
  {
    id: "contactEmail",
    label: "Email contact",
    placeholder: "Email",
    value: entityForm.contactEmail,
    description: descriptions["ContactEmail"],
    group: "Coordonnées",
  },
  {
    id: "country",
    label: "Pays d’origine",
    placeholder: "Pays",
    value: entityForm.country,
    description: descriptions["Country"],
    group: "Coordonnées",
  },
  {
    id: "city",
    label: "Ville",
    placeholder: "Ville siège",
    value: entityForm.city,
    description: descriptions["City"],
    group: "Coordonnées",
  },
  {
    id: "foundedYear",
    label: "Année de création",
    placeholder: "Année",
    value: entityForm.foundedYear,
    description: descriptions["FoundedYear"],
    group: "Coordonnées",
  },
  {
    id: "founder",
    label: "Fondateur(s)",
    placeholder: "Fondateur",
    value: entityForm.founder,
    description: descriptions["Founder"],
    group: "Coordonnées",
  },

  // POSITIONNEMENT & ACTIVITÉ
  {
    id: "industry",
    label: "Secteur",
    placeholder: "Secteur",
    value: entityForm.industry,
    description: descriptions["Industry"],
    group: "Positionnement",
  },
  {
    id: "mainColor",
    label: "Couleur principale",
    placeholder: "Couleur",
    value: entityForm.mainColor,
    description: descriptions["MainColor"],
    group: "Positionnement",
  },
  {
    id: "parentGroup",
    label: "Groupe parent",
    placeholder: "Groupe parent",
    value: entityForm.parentGroup,
    description: descriptions["ParentGroup"],
    group: "Positionnement",
  },
  {
    id: "notes",
    label: "Notes",
    placeholder: "Notes internes",
    value: entityForm.notes,
    description: descriptions["Notes"],
    group: "Positionnement",
  },

  // RÉSEAUX SOCIAUX
  {
    id: "facebookUrl",
    label: "Facebook",
    placeholder: "Facebook URL",
    value: entityForm.facebookUrl,
    description: descriptions["FacebookUrl"],
    group: "Réseaux sociaux",
  },
  {
    id: "instagramUrl",
    label: "Instagram",
    placeholder: "Instagram URL",
    value: entityForm.instagramUrl,
    description: descriptions["InstagramUrl"],
    group: "Réseaux sociaux",
  },
  {
    id: "linkedInUrl",
    label: "LinkedIn",
    placeholder: "LinkedIn URL",
    value: entityForm.linkedInUrl,
    description: descriptions["LinkedInUrl"],
    group: "Réseaux sociaux",
  },

  // GESTION
  {
    id: "isActive",
    label: "Active ?",
    placeholder: "Statut",
    value: entityForm.isActive ? "Oui" : "Non",
    description: descriptions["IsActive"],
    group: "Gestion",
  },
];
