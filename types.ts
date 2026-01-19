
export interface Party {
  id: string;
  name: string;
  amount: number;
}

export interface DistributionResult {
  donorId: string;
  donorName: string;
  recipientId: string;
  recipientName: string;
  amount: number;
}

export interface CalculationSummary {
  donorTotals: Record<string, number>;
  recipientTotals: Record<string, number>;
  grandTotal: number;
  matrix: DistributionResult[];
}
