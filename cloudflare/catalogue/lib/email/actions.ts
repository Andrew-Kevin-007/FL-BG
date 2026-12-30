// This build has no form endpoint. Components also hide the forms without credentials.
export async function subscribeByEmail(): Promise<string> {
  return "unavailable";
}

export const sendEnquiry = subscribeByEmail;
