export default interface Insurer {
  id: number;
  name: string;
  registrationNumber: string;
  foundedYear: number;
  headQuarters?: string;
  phoneNumber?: string;
  email?: string;
  postalAddress?: string;
  webSite?: string;
  isActive?: string;
  createdDate: Date;
  updatedDate: Date;
  locked: boolean;
}
