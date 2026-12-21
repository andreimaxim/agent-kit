import { findEvents, findUser } from "../db/events";
export async function getActivity(workspaceId: string) {
  const events = await findEvents(workspaceId);
  return Promise.all(events.map(async (e) => ({ ...e, actor: await findUser(e.actorId) })));
}
