import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";
import { fetchAssignees } from "./support.api";

/** Osobe kojima se tiket može dodijeliti; za filter liste i izbor u tiketu. */
export function useAssignees() {
  return useQuery({ queryKey: queryKeys.support.assignees, queryFn: fetchAssignees });
}
