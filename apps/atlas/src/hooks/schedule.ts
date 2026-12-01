import { useRef, useState } from 'react';
import dayjs from 'dayjs';
import { ScheduleEventData } from '@mantine/schedule';
import { EventFormData, EventGet } from '@repo/types';
import { useStoreEvent } from '@repo/store';

export const useEventCrud = () => {
  const events = useStoreEvent((s) => s.events);
  const [formOpened, setFormOpened] = useState(false);
  const [selectedEventData, setSelectedEventData] = useState<EventFormData | null>(null);
  const mobileSelectedDate = useRef<string>(dayjs().format('YYYY-MM-DD'));

  const handleTimeSlotClick = ({ slotStart, slotEnd }: { slotStart: string; slotEnd: string }) => {
    setSelectedEventData({
      title: '',
      start: new Date(slotStart),
      end: new Date(slotEnd),
      allDay: false,
    });
    setFormOpened(true);
  };

  const handleAllDaySlotClick = (slotDate: string) => {
    setSelectedEventData({
      title: '',
      start: dayjs(slotDate).startOf('day').toDate(),
      end: dayjs(slotDate).endOf('day').toDate(),
      allDay: true,
    });
    setFormOpened(true);
  };

  const handleDayClick = (date: string) => {
    setSelectedEventData({
      title: '',
      start: dayjs(date).startOf('day').toDate(),
      end: dayjs(date).endOf('day').toDate(),
      allDay: true,
    });
    setFormOpened(true);
  };

  const handleSlotDragEnd = (rangeStart: string, rangeEnd: string) => {
    setSelectedEventData({
      title: '',
      start: new Date(rangeStart),
      end: new Date(rangeEnd),
      allDay: false,
    });
    setFormOpened(true);
  };

  const handleEventClick = (event: ScheduleEventData) => {
    const sourceId = getSourceEventId(event);
    const sourceEvent = sourceId ? events?.find((ev) => String(ev.id) === sourceId) : undefined;

    const target = sourceEvent ?? event;

    setSelectedEventData({
      id: String(target.id),
      title: target.title,
      start: new Date(target.start),
      end: new Date(target.end),
      color: event.color,
      allDay: (target as Record<string, any>).allDay ?? false,
      description: (target as Record<string, any>).description ?? undefined,
      location: (target as Record<string, any>).location ?? undefined,
      calendarId: (target as Record<string, any>).calendarId ?? undefined,
      recurringRuleId: (target as Record<string, any>).recurringRuleId ?? undefined,
    });
    setFormOpened(true);
  };

  const handleCreateMobileEvent = () => {
    const selectedDate = mobileSelectedDate.current;
    setSelectedEventData({
      title: '',
      start: dayjs(selectedDate).startOf('day').toDate(),
      end: dayjs(selectedDate).endOf('day').toDate(),
      allDay: true,
    });
    setFormOpened(true);
  };

  const handleCreateEvent = (params?: { calendarId?: string }) => {
    setSelectedEventData({
      title: '',
      start: new Date(),
      end: dayjs().add(1, 'hour').toDate(),
      allDay: false,
      calendarId: params?.calendarId,
    });
    setFormOpened(true);
  };

  const closeForm = () => {
    setFormOpened(false);
  };

  const handleExitTransitionEnd = () => {
    setSelectedEventData(null);
  };

  return {
    formOpened,
    selectedEventData,
    mobileSelectedDate,
    closeForm,
    handleExitTransitionEnd,
    scheduleHandlers: {
      onTimeSlotClick: handleTimeSlotClick,
      onAllDaySlotClick: handleAllDaySlotClick,
      onDayClick: handleDayClick,
      onSlotDragEnd: handleSlotDragEnd,
      onEventClick: handleEventClick,
    },
    handleCreateMobileEvent,
    handleCreateEvent,
  };
};

export const getSourceEventId = (
  eventOrId: string | number | { id?: string | number; sourceEventId?: string } | null | undefined,
): string | null => {
  if (!eventOrId) return null;

  if (typeof eventOrId === 'object') {
    if (eventOrId.sourceEventId) return String(eventOrId.sourceEventId);
    if (eventOrId.id !== undefined) return String(eventOrId.id).split('__')[0];
    return null;
  }

  return String(eventOrId).split('__')[0];
};
