export function getLogger(service: string) { return { info: (m: string, meta?: object) => console.log(service, m, meta) }; }
