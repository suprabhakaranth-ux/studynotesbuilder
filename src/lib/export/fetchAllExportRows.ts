/** Read every page without changing filters, ordering, or access permissions. */
export async function fetchAllExportRows<T>(
  makeQuery: () => {
    range: (from: number, to: number) => PromiseLike<{
      data: T[] | null;
      error: unknown;
    }>;
  },
): Promise<{ data: T[]; error: null }> {
  // Stay below the database's per-request row cap.
  const pageSize = 500;
  const rows: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await makeQuery().range(from, from + pageSize - 1);
    if (error) throw error;
    const page = data ?? [];
    rows.push(...page);
    if (page.length < pageSize) return { data: rows, error: null };
  }
}