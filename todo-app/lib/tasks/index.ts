import { localRepository } from "./local-repository";
import type { TaskRepository } from "./repository";

// Swap this for an API-backed repository when the backend is ready.
export const taskRepository: TaskRepository = localRepository;
