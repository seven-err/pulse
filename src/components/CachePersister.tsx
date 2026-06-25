import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { attachPulseCachePersistence } from "../lib/cachePersistence";

export function CachePersister() {
  const queryClient = useQueryClient();

  useEffect(() => attachPulseCachePersistence(queryClient), [queryClient]);

  return null;
}
