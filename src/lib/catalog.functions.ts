import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import { fetchCatalog } from "./catalog.server";

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => fetchCatalog());

export const catalogQueryOptions = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 60_000,
});
