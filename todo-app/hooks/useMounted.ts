"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False during server rendering and hydration. */
export const useMounted = () => useSyncExternalStore(subscribe, () => true, () => false);
