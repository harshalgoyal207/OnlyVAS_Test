export interface VerificationProvider {
  submit(subjectId: string, documentUrl: string): Promise<{ providerRef: string }>;
  checkStatus(providerRef: string): Promise<"PENDING" | "VERIFIED" | "FAILED">;
}

export class FakeVerificationProvider implements VerificationProvider {
  async submit(subjectId: string, documentUrl: string): Promise<{ providerRef: string }> {
    // In a real provider like Persona, you'd call their API and get an inquiry/reference ID back.
    const fakeRef = `fake_verify_${subjectId}_${Date.now()}`;
    console.log(`[FakeProvider] Submitted docs for ${subjectId}. Ref: ${fakeRef}`);
    return { providerRef: fakeRef };
  }

  async checkStatus(providerRef: string): Promise<"PENDING" | "VERIFIED" | "FAILED"> {
    // Simulating async processing: normally we'd hit the provider's API.
    // For the fake provider, we'll pseudo-randomly resolve it.
    // If we wanted deterministic tests, we could parse the providerRef.
    // Here, 80% chance it succeeds, 20% it fails. 
    // We only resolve if the timestamp is older than 1 minute to simulate delay.
    
    const parts = providerRef.split("_");
    const timestamp = parseInt(parts[parts.length - 1], 10);
    const ageMs = Date.now() - timestamp;
    
    // Simulate it takes 30 seconds for the fake provider to make a decision
    if (ageMs < 30000) {
      return "PENDING";
    }

    // Pseudo-random deterministic choice based on timestamp
    if (timestamp % 5 === 0) {
      return "FAILED";
    }
    
    return "VERIFIED";
  }
}

export const verificationProvider = new FakeVerificationProvider();
