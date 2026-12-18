export function issueSessionToken(userId: string) { return "tok_" + userId; }
export function refreshSessionToken(token: string) { return token + "_r"; }
