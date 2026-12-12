import type { TagRepository } from "./tag-repository";

const KEY = "todo-app:tags:v1";

export const localTagRepository: TagRepository = {
  async list() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (Array.isArray(data?.tags)) return data.tags.filter((t: unknown) => typeof t === "string");
    } catch {
      // Unreadable: the tags still in use are picked up from the tasks.
    }
    return [];
  },
  async save(tags) {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, tags }));
  },
};
