/* Anything with a list: tour packages, private rates, review screenshots. */
export interface ListSource<TItem> {
  getAll(): Promise<TItem[]>;
}

/*
  Uses the dashboard's list from Supabase, but falls back to the built in list while that one is
  still empty, like right after the database is created. If loading fails we don't hide it. Visitors
  get Try again, not outdated prices.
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
