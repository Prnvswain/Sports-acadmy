export function generateReceiptNumber(
  prefix: string,
  sequence: number,
): string {
  const year = new Date().getFullYear();
  const padded = String(sequence).padStart(5, "0");
  return `${prefix}-${year}-${padded}`;
}
