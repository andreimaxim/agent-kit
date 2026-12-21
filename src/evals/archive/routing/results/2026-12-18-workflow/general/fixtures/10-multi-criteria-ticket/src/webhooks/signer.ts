export function signPayload(secret: string, body: string) { return secret + ":" + body.length; }
