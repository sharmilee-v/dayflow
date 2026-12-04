import { getCollections } from "./mongodb";
import { DEFAULT_LISTS } from "./constants";

export async function createDefaultLists(userId: string) {
  const { lists } = await getCollections();
  const now = new Date();
  await lists.insertMany(
    DEFAULT_LISTS.map((list) => ({
      ...list,
      userId,
      createdAt: now,
      updatedAt: now,
    })),
  );
}

export async function nextListOrder(userId: string) {
  const { lists } = await getCollections();
  const last = await lists.find({ userId }).sort({ order: -1 }).limit(1).next();
  return (last?.order ?? -1024) + 1024;
}

export async function firstListId(userId: string) {
  const { lists } = await getCollections();
  const first = await lists.find({ userId }).sort({ order: 1 }).limit(1).next();
  return first?._id.toHexString() ?? null;
}
