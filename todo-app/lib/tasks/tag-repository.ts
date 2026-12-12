/** Stores the user's tags in their chosen order. Async, so an API can replace it. */
export interface TagRepository {
  list(): Promise<string[]>;
  save(tags: string[]): Promise<void>;
}
