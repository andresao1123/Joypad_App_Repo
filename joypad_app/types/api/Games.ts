export type RawgOrdering =
  | "name"
  | "-name"
  | "released"
  | "-released"
  | "added"
  | "-added"
  | "created"
  | "-created"
  | "updated"
  | "-updated"
  | "rating"
  | "-rating"
  | "metacritic"
  | "-metacritic";

export type OrderingOption = {
  key: RawgOrdering;
  label: string;
};

export type RawgListItem = {
  id: number;
  name: string;
  slug: string;
};

export type RawgFilters = {
  platformIds?: number[];
  genreSlugs?: string[];
  metacriticRange?: string;
  storeIds?: number[];
  tagSlugs?: string[];
  datesRange?: string;
};
