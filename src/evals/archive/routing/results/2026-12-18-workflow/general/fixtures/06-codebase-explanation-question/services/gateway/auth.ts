export function verifyHeader(authHeader: string) { return { userId: authHeader.replace("Bearer tok_", "") }; }
