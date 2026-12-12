"use client";

import { normalizeTag, OTHERS } from "@/lib/tasks/tags";
import { CloseIcon } from "./icons";
import { TagDot } from "./Tag";

type Props = {
  id: string;
  tags: string[];
  draft: string;
  suggestions: string[];
  onTags: (tags: string[]) => void;
  onDraft: (draft: string) => void;
};

export const addTag = (tags: string[], raw: string) => {
  const tag = normalizeTag(raw);
  return tag && !tags.includes(tag) ? [...tags, tag] : tags;
};

export function TagInput({ id, tags, draft, suggestions, onTags, onDraft }: Props) {
  const commit = (raw: string) => {
    onTags(raw.split(",").reduce(addTag, tags));
    onDraft("");
  };
  const matches = suggestions.filter((s) => !tags.includes(s) && s.includes(normalizeTag(draft)));
  const open = matches.slice(0, 6);
  // The default tag stays on offer however many others there are.
  if (matches.includes(OTHERS) && !open.includes(OTHERS)) open[5] = OTHERS;

  return (
    <div>
      <div className="field flex flex-wrap items-center gap-1.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
        {tags.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1.5 rounded-full bg-sunken py-0.5 pr-1 pl-2.5 text-sm">
            <TagDot tag={tag} />
            {tag}
            <button type="button" aria-label={`Remove tag ${tag}`} onClick={() => onTags(tags.filter((t) => t !== tag))} className="cursor-pointer rounded-full p-0.5 hover:text-accent-ink">
              <CloseIcon className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          autoComplete="off"
          onChange={(e) => (e.target.value.includes(",") ? commit(e.target.value) : onDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && draft.trim()) {
              e.preventDefault();
              commit(draft);
            } else if (e.key === "Backspace" && !draft) {
              onTags(tags.slice(0, -1));
            }
          }}
          placeholder={tags.length ? "" : "work, errands"}
          className="min-w-24 flex-1 bg-transparent outline-none! placeholder:text-ink-3"
        />
      </div>
      {open.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {open.map((s) => (
            <button key={s} type="button" onClick={() => commit(s)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-ink-3 px-2.5 py-0.5 text-sm text-ink-2 hover:border-solid hover:text-ink">
              <TagDot tag={s} />
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
