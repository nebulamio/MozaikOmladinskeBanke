/** Jedini oblik liste koji API vraća. */
export interface ListResponse<TItem> {
  items: TItem[];
  total: number;
  page: number;
  pageSize: number;
}
