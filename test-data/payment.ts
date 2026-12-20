export interface PaymentPayload {
  cardholderName: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

export function createTestPaymentData(
  overrides: Partial<PaymentPayload> = {},
): PaymentPayload {
  return {
    cardholderName: 'Test User',
    cardNumber: '4100000000000000',
    cvc: '123',
    expiryMonth: '12',
    expiryYear: '2030',
    ...overrides,
  };
}