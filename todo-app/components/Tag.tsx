import { tagColor } from "@/lib/tasks/tags";

export const TagDot = ({ tag }: { tag: string }) => (
  <span aria-hidden className="size-2 shrink-0 rounded-[2px]" style={{ background: tagColor(tag) }} />
);
