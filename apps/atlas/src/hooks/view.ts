import { useStoreView } from '@atlas/store/state/view';

export const useViewStride = () => {
  const sortValue = useStoreView((s) => s.view && s.view.stride.sortBy);
  const setSort = useStoreView((s) => s.setSortStride);
  const clearSort = useStoreView((s) => s.clearSortStride);

  return { sortValue, setSort, clearSort };
};
