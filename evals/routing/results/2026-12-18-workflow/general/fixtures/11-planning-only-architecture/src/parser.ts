export let sharedState: Record<string, unknown> = {};
export function parse(doc: any) { sharedState = { id: doc.docId }; return { ...doc, tokens: doc.body.split(" ") }; }
