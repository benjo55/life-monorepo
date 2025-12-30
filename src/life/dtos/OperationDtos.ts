export interface WithdrawalDetailDto {
  grossAmount: number;
  isScheduled: boolean;
  frequency?: string;
  startDate?: Date;
}

export interface ArbitrageDetailDto {
  fromSupportId: number;
  toSupportId: number;
  percentage: number;
}

export interface AdvanceDetailDto {
  amount: number;
  interestRate: number;
  maturityDate: Date;
}

export interface PaymentDetailDto {
  amount: number;
  paymentMethod: string;
  frequency?: string;
  startDate?: Date;
  sourceOfFunds?: string;
}

export interface OperationSupportAllocationDto {
  supportId: number;
  amount?: number;
  percentage?: number;
}

export interface OperationDto {
  id: number;
  contractId: number;
  compartmentId?: number;
  type: string;
  status: string;
  operationDate: string;
  amount?: number;
  currency: string;

  withdrawal?: WithdrawalDetailDto;
  arbitrage?: ArbitrageDetailDto;
  advance?: AdvanceDetailDto;
  payment?: PaymentDetailDto;

  allocations: OperationSupportAllocationDto[];
}
