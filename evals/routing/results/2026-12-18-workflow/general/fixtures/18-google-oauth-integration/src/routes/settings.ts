export function changePassword(user: { passwordHash: string }, next: string) { return { ...user, passwordHash: next }; }
