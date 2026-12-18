import { signPayload } from "./signer";
export function deliver(secret: string, body: string) { return { "X-Webhook-Signature": signPayload(secret, body) }; }
