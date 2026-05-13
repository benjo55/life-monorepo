import { z } from "zod";
import Brand from "../entities/Brand";
import schemaBrand from "../schemas/schemaBrand";
export type BrandForm = z.infer<typeof schemaBrand>;

// export const leftLabelsBrand: { [key in keyof Brand]: string } = {
//   id: "Id",
//   brandCode: "Code Marque",
//   brandName: "Nom Marque",
//   description: "Description",
//   logoUrl: "URL Logo",
//   slogan: "Slogan",
//   website: "Site Web",
//   contactEmail: "Email Contact",
//   country: "Pays",
//   city: "Ville",
//   foundedYear: "Année de Création",
//   founder: "Fondateur",
//   industry: "Secteur d'Activité",
//   mainColor: "Couleur Principale",
//   facebookUrl: "URL Facebook",
//   instagramUrl: "URL Instagram",
//   linkedInUrl: "URL LinkedIn",
//   notes: "Notes",
//   parentGroup: "Groupe Parent",
//   isActive: "Actif",
//   createdDate: "Date de Création",
//   updatedDate: "Date de mise à jour",
// };

export const dateBrands: Brand[] = [];

export const dataBrandForm: BrandForm = {
  brandCode: "",
  brandName: "",
  description: "",
  logoUrl: "",
  slogan: "",
  website: "",
  contactEmail: "",
  country: "",
  city: "",
  foundedYear: 1934,
  founder: "",
  industry: "",
  mainColor: "",
  facebookUrl: "",
  instagramUrl: "",
  linkedInUrl: "",
  notes: "",
  parentGroup: "",
  isActive: true,

  createdDate: new Date(),
  updatedDate: new Date(),
};

export const dataBrand: Brand = {
  id: 0,
  brandCode: "",
  brandName: "",
  description: "",
  logoUrl: "",
  slogan: "",
  website: "",
  contactEmail: "",
  country: "",
  city: "",
  foundedYear: 1934,
  founder: "",
  industry: "",
  mainColor: "",
  facebookUrl: "",
  instagramUrl: "",
  linkedInUrl: "",
  notes: "",
  parentGroup: "",
  isActive: true,
  locked: false,

  createdDate: new Date(),
  updatedDate: new Date(),
};
