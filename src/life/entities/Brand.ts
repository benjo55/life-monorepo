export default interface Brand {
  id: number;
  brandCode: string;
  brandName: string;
  description: string;
  logoUrl: string;
  slogan: string;
  website: string;
  contactEmail: string;
  country: string;
  city: string;
  foundedYear?: number;
  founder: string;
  industry: string;
  mainColor: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedInUrl: string;
  notes: string;
  parentGroup: string;
  isActive: boolean;
  createdDate: Date;
  updatedDate: Date;
  locked: boolean;
}
