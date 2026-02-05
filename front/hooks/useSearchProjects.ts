import { useEffect, useMemo, useState } from "react";
import type { Fetcher } from "swr";
import useSWR from "swr";

import { emptyArray, fetcher } from "@app/lib/swr/swr";
import type { SearchProjectsResponseBody } from "@app/pages/api/w/[wId]/spaces/search_projects";

type ProjectSearchResult = SearchProjectsResponseBody["projects"][number];

interface UseSearchProjectsParams {
  workspaceId: string;
  enabled?: boolean;
  query?: string;
}

export function useSearchProjects({
  workspaceId,
  enabled = true,
  query = "",
}: UseSearchProjectsParams) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const isDebouncing = query !== debouncedQuery;

  const shouldFetch = useMemo(() => {
    return !!(enabled && workspaceId);
  }, [enabled, workspaceId]);

  const searchKey = shouldFetch
    ? `/api/w/${workspaceId}/spaces/search_projects?query=${encodeURIComponent(debouncedQuery)}`
    : null;

  const searchFetcher: Fetcher<SearchProjectsResponseBody> = fetcher;

  const { data, error, isLoading, isValidating } = useSWR(
    searchKey,
    searchFetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );

  return {
    projects: data?.projects ?? emptyArray<ProjectSearchResult>(),
    isSearching: isLoading || isValidating || isDebouncing,
    isSearchError: error,
    searchQuery: debouncedQuery,
  };
}
