import { Suspense } from "react";
import { Agenda } from "@/components/Agenda";

export default function Page() {
  // Agenda reads the filters from the URL, which needs a Suspense boundary.
  return (
    <Suspense>
      <Agenda />
    </Suspense>
  );
}
