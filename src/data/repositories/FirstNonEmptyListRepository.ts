/** Anything that lists items: tour packages, private rates, review screenshots. */
export interface ListSource<TItem> {
  getAll(): Promise<TItem[]>;
}

/**
 * Uses the admin's list (Supabase), but shows the built-in list while the admin's is
 * still empty, e.g. right after the database is created. A failed load is not hidden:
 * visitors get "Try again" rather than old prices.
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
