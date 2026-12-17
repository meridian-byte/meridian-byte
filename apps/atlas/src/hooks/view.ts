import { useStoreView } from '@atlas/store/state/view';

export const useViewStride = () => {
  const sortValue = useStoreView((s) => s.view && s.view.stride.sortBy);
  const setSort = useStoreView((s) => s.setSortStride);
  const clearSort = useStoreView((s) => s.clearSortStride);

  const groupValue = useStoreView((s) => s.view && s.view.stride.groupBy);
  const setGroup = useStoreView((s) => s.setGroupStride);
  const clearGroup = useStoreView((s) => s.clearGroupStride);

  return {
    sortValue,
    setSort,
    clearSort,
    groupValue,
    setGroup,
    clearGroup,
  };
};
