/* Any list-based content: tour packages, private rates and review screenshots. */
export interface ListSource<TItem> {
  getAll(): Promise<TItem[]>;
}

/*
  Uses the dashboard list from Supabase, and falls back to the built-in list while the dashboard
  list is still empty, for example right after the database is created. Load errors are not hidden:
  visitors see Try again rather than outdated prices.
*/
export class FirstNonEmptyListRepository<TItem> implements ListSource<TItem> {
  private readonly primary: ListSource<TItem>;
  private readonly fallback: ListSource<TItem>;

  constructor(primary: ListSource<TItem>, fallback: ListSource<TItem>) {
    this.primary = primary;
    this.fallback = fallback;
  }

  async getAll(): Promise<TItem[]> {
    const items = await this.primary.getAll();
    return items.length > 0 ? items : this.fallback.getAll();
  }
}
