"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getYear = () => String(new Date().getFullYear());
const getServerYear = () => "";

/** The current year, read only in the browser, so prerendered pages never freeze it. */
export default function CurrentYear() {
  return <>{useSyncExternalStore(subscribe, getYear, getServerYear)}</>;
}
