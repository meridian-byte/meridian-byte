import { capitalizeWords } from '@repo/utils';
import { APP_SUBNAMES, DEFAULT_NAME, URL_PARAM_NAME } from './app';
import {
  IconCalendarEventFilled,
  IconCalendarFilled,
  IconClockExclamation,
  IconHome2Filled,
  IconInboxFilled,
} from '@tabler/icons-react';

export const strideLinks = [
  {
    link: `/${APP_SUBNAMES.STRIDE}`,
    label: capitalizeWords(APP_SUBNAMES.STRIDE),
    icon: IconHome2Filled,
  },
  {
    link: `/${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${DEFAULT_NAME.TASK_LIST.INBOX}`,
    label: capitalizeWords(DEFAULT_NAME.TASK_LIST.INBOX),
    icon: IconInboxFilled,
  },
  {
    link: `/${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${DEFAULT_NAME.TASK_LIST.TODAY}`,
    label: capitalizeWords(DEFAULT_NAME.TASK_LIST.TODAY),
    icon: IconCalendarFilled,
  },
  {
    link: `/${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${DEFAULT_NAME.TASK_LIST.UPCOMING}`,
    label: capitalizeWords(DEFAULT_NAME.TASK_LIST.UPCOMING),
    icon: IconCalendarEventFilled,
  },
  {
    link: `/${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${DEFAULT_NAME.TASK_LIST.OVERDUE}`,
    label: capitalizeWords(DEFAULT_NAME.TASK_LIST.OVERDUE),
    icon: IconClockExclamation,
  },
];
