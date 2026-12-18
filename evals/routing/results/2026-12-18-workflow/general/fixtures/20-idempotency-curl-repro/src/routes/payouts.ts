export function createPayout(body: { account_id: string; amount_cents: number; currency: string }) {
  return { status: 201, id: "po_" + Math.random().toString(36).slice(2), ...body };
}
