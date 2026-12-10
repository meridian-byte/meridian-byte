import { sortArray } from '@repo/utils';
import { useListingParams } from './url-params';
import { Order } from '@repo/types';

export type ListItem = {
  title: string;
  createdAt: string;
  updatedAt: string;
} & any;

export type ListItemGroup = {
  title: string;
  items: ListItem[];
};

export enum GroupListValue {
  PRIORITY = 'priority',
  DUE_DATE = 'due-date',
}

export const useListingItems = (items: ListItem[]) => {
  const {
    layout,
    sortBy,
    groupBy, // add support for this below
  } = useListingParams();

  const sortLogic = (i: ListItem) => {
    if (!sortBy) return i.createdAt;

    if (sortBy.includes('title')) return i.title;
    if (sortBy.includes('createdAt')) return i.createdAt;
    if (sortBy.includes('updatedAt')) return i.updatedAt;

    return i.createdAt;
  };

  const sortOrder = () => {
    if (!sortBy) return Order.DESCENDING;

    if (sortBy.toLowerCase().includes(Order.ASCENDING.toLowerCase())) {
      return Order.ASCENDING;
    } else {
      return Order.DESCENDING;
    }
  };

  const resolvedItems = sortArray(items, sortLogic, sortOrder());

  const resolvedItemGroups: ListItemGroup[] = []; // to be passed below to 'itemGroups'

  return { layout, items: resolvedItems, itemGroups: resolvedItemGroups };
};
