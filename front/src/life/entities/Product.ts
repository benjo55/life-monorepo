export default interface Product {
  id: number;
  productCode: string;
  productName: string;
  createdDate: Date;
  updatedDate: Date;
  contractCount: number;
  insurerId: number;
  locked: boolean;
}
