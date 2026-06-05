export interface FeeCalculationInput {
  planAmount: number;
  durationDays: number;
  enrollmentDate: Date;
  billingDate?: Date;
}

export interface FeeCalculationResult {
  amount: number;
  dueDate: Date;
  periodStart: Date;
  periodEnd: Date;
}

export function calculateFeeDue(
  input: FeeCalculationInput,
): FeeCalculationResult {
  const billingDate = input.billingDate ?? new Date();
  const periodStart = new Date(input.enrollmentDate);
  const periodEnd = new Date(periodStart);
  periodEnd.setDate(periodEnd.getDate() + input.durationDays);

  return {
    amount: input.planAmount,
    dueDate: billingDate,
    periodStart,
    periodEnd,
  };
}
