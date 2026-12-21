"use client";

import * as React from "react";

import {
  ERP_LIST_PAGE_SIZE,
  listOffsetFromPage,
  listPageNumberFromOffset,
  listPageStride,
  type ListPageResult,
} from "@/lib/list-pagination";

type UseUrlBrowseListPaginationOptions = {
  page: number;
  pageSize?: number;
  /** When true, URL page math uses `pageSize` (client-side search slices). */
  searchActive?: boolean;
  listPage?: ListPageResult<unknown> | undefined;
};

export function useUrlBrowseListPagination({
  page,
  pageSize = ERP_LIST_PAGE_SIZE,
  searchActive = false,
  listPage,
}: UseUrlBrowseListPaginationOptions) {
  const [browsePageStride, setBrowsePageStride] = React.useState(pageSize);

  React.useLayoutEffect(() => {
    if (searchActive || !listPage || listPage.items.length === 0) return;
    if (listPage.offset + listPage.items.length >= listPage.total) return;
    const stride = listPageStride(
      listPage.limit,
      listPage.items.length,
      listPage.total,
      listPage.offset
    );
    if (stride > 0 && stride !== browsePageStride) {
      setBrowsePageStride(stride);
    }
  }, [browsePageStride, listPage, searchActive]);

  const browseOffset = listOffsetFromPage(page, browsePageStride);
  const searchOffset = listOffsetFromPage(page, pageSize);

  const pageFromNextOffset = React.useCallback(
    (nextOffset: number) => {
      const stride = searchActive ? pageSize : browsePageStride;
      return listPageNumberFromOffset(nextOffset, stride);
    },
    [browsePageStride, pageSize, searchActive]
  );

  return {
    browseOffset,
    searchOffset,
    browsePageStride,
    pageSize,
    pageFromNextOffset,
  };
}