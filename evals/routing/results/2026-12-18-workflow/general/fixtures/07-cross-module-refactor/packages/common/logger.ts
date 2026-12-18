export function createLogger(name: string) { return { info: (m: string) => console.log(name, m) }; }
