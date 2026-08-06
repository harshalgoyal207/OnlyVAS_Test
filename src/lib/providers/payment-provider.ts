export interface PaymentProvider {
  /**
   * Initiates a charge for a trial shift.
   * @param trialShiftId The ID of the TrialShift record in the database
   * @param amount The amount to charge
   * @returns The initial status of the charge
   */
  charge(trialShiftId: string, amount: number): Promise<{ status: "PENDING" | "PAID" | "FAILED" }>;
}

/**
 * FakePaymentProvider simulates an escrow/payment gateway for testing.
 * It immediately returns "PENDING", but we can either background process it
 * or (for simplicity in our mock environment) we will just trigger a timeout 
 * in a background API call that resolves it after a few seconds.
 */
export class FakePaymentProvider implements PaymentProvider {
  async charge(trialShiftId: string, amount: number): Promise<{ status: "PENDING" | "PAID" | "FAILED" }> {
    console.log(`[FakePayment] Initiating charge of $${amount} for TrialShift ${trialShiftId}`);
    
    // In a real app with a message queue (like Inngest/Upstash), we would enqueue a job here.
    // For this demonstration, we can just fetch an internal API endpoint in the background
    // without awaiting it, which will sleep for 2 seconds and then update the DB.
    
    // We do NOT await this. It runs in the background.
    fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/internal/simulate-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trialShiftId, amount })
    }).catch(console.error);

    return { status: "PENDING" };
  }
}

export const paymentProvider = new FakePaymentProvider();
