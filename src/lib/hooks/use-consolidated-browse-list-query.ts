"use client";

import * as React from "react";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";

import { consolidateListBrowsePage } from "@/lib/list-browse-page";
import {
  ERP_LIST_PAGE_SIZE,
  listOffsetFromPage,
  listPageNumberFromOffset,
  listPageStride,
  type ListPageResult,
} from "@/lib/list-pagination";

type ListQueryWithoutOffset = {
  limit?: number;
  offset?: number;
};

export type ConsolidatedBrowseListQueryResult<TItem> = UseQueryResult<
  ListPageResult<TItem>,
  Error
> & {
  browseOffset: number;
  pageFromNextOffset: (nextOffset: number) => number;
  presentation: {
    items: TItem[];
    total: number;
    offset: number;
    limit: number;
  };
};

export function useConsolidatedBrowseListQuery<
  TItem,
  TQuery extends ListQueryWithoutOffset,
>(options: {
  queryKey: readonly unknown[];
  page: number;
  listQuery: Omit<TQuery, "offset">;
  enabled?: boolean;
  fetchPage: (query: TQuery) => Promise<ListPageResult<TItem>>;
}): ConsolidatedBrowseListQueryResult<TItem> {
  const pageSize = options.listQuery.limit ?? ERP_LIST_PAGE_SIZE;
  const [browsePageStride, setBrowsePageStride] = React.useState(pageSize);
  const browseOffset = listOffsetFromPage(options.page, browsePageStride);

  const fullQuery = React.useMemo(
    () =>
      ({
        ...options.listQuery,
        limit: pageSize,
        offset: browseOffset,
      }) as TQuery,
    [browseOffset, options.listQuery, pageSize]
  );

  const query = useQuery({
    queryKey: [...options.queryKey, fullQuery],
    enabled: options.enabled,
    queryFn: () =>
      browseOffset > 0
        ? options.fetchPage(fullQuery)
        : consolidateListBrowsePage(options.fetchPage, fullQuery),
  });

  React.useLayoutEffect(() => {
    const data = query.data;
    if (!data || data.items.length === 0) return;
    if (data.offset + data.items.length >= data.total) return;
    const stride = listPageStride(
      data.limit,
      data.items.length,
      data.total,
      data.offset
    );
    if (stride > 0 && stride !== browsePageStride) {
      setBrowsePageStride(stride);
    }
  }, [browsePageStride, query.data]);

  const pageFromNextOffset = React.useCallback(
    (nextOffset: number) => listPageNumberFromOffset(nextOffset, browsePageStride),
    [browsePageStride]
  );

  const presentation = React.useMemo(
    () => ({
      items: query.data?.items ?? [],
      total: query.data?.total ?? 0,
      offset: query.data?.offset ?? browseOffset,
      limit: query.data?.limit ?? pageSize,
    }),
    [browseOffset, pageSize, query.data]
  );

  return {
    ...query,
    browseOffset,
    pageFromNextOffset,
    presentation,
  };
}