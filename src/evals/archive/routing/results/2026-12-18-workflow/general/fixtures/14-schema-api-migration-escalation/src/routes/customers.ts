export function createCustomer(body: { name: string; billing_email?: string }) { return body; }
export function getCustomer(id: string) { return { id, billing_email: "ap@acme.com" }; }
