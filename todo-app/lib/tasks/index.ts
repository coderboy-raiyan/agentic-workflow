import { localRepository } from "./local-repository";
import { localTagRepository } from "./local-tag-repository";
import type { TaskRepository } from "./repository";
import type { TagRepository } from "./tag-repository";

// Swap these for API-backed repositories when the backend is ready.
export const taskRepository: TaskRepository = localRepository;
export const tagRepository: TagRepository = localTagRepository;
