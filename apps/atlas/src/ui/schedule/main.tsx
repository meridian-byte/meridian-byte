'use client';

import React, { memo, useCallback, useMemo, useState } from 'react';
import { useStoreCalendar, useStoreEvent, useStoreRecurringRule, useStoreView } from '@repo/store';
import { useSubView } from '@repo/store';
import { Schedule, ScheduleEventData, ScheduleViewLevel } from '@mantine/schedule';
import { generateUUID } from '@repo/utils';
import {
  ActionIcon,
  Box,
  Group,
  HoverCard,
  HoverCardDropdown,
  HoverCardTarget,
  Modal,
  UnstyledButton,
} from '@mantine/core';
import EventDetails from './event-details';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { EventGet, SyncStatus } from '@repo/types';
import { useEventCrud } from '@atlas/hooks/schedule';
import { IconPlus } from '@tabler/icons-react';
import FormEvent from '../form/event';
import PartialLoading from '../partial/loading';
import { SHELL_VALUES } from '@atlas/constants';

const EMPTY_EVENTS: any[] = [];
const EMPTY_CALENDARS: any[] = [];

function isAllDayEvent(event: ScheduleEventData) {
  const start = dayjs(event.start);
  const end = dayjs(event.end);
  return start.isSame(start.startOf('day')) && end.isSame(end.startOf('day'));
}

const MemoSchedule = memo(Schedule);

export default function Main() {
  const subViewValue = useStoreView((s) => s.view?.subView);
  const { showSubViewPave } = useSubView();

  const events = useStoreEvent((s) => s.events);
  const setEvents = useStoreEvent((s) => s.setEvents);
  const calendars = useStoreCalendar((s) => s.calendars);
  const recurringRules = useStoreRecurringRule((s) => s.recurringRules);

  const eventCrud = useEventCrud();
  const [date, setDate] = useState<string>(() => new Date().toISOString());

  const calendarMap = useMemo(() => {
    const map = new Map<string, any>();
    for (const cal of calendars ?? EMPTY_CALENDARS) {
      map.set(cal.id, cal);
    }
    return map;
  }, [calendars]);

  const visibleRange = useMemo(() => {
    const anchor = dayjs(date);
    switch (subViewValue) {
      case 'day':
        return {
          start: anchor.startOf('day').subtract(7, 'day').toDate(),
          end: anchor.endOf('day').add(7, 'day').toDate(),
        };
      case 'week':
        return {
          start: anchor.startOf('week').subtract(14, 'day').toDate(),
          end: anchor.endOf('week').add(14, 'day').toDate(),
        };
      case 'year':
        return {
          start: anchor.startOf('year').subtract(1, 'month').toDate(),
          end: anchor.endOf('year').add(1, 'month').toDate(),
        };
      case 'month':
      default:
        return {
          start: anchor.startOf('month').subtract(14, 'day').toDate(),
          end: anchor.endOf('month').add(14, 'day').toDate(),
        };
    }
  }, [date, subViewValue]);

  const eventItems = useMemo<ScheduleEventData[]>(() => {
    const projected = expandRecurringEvents({
      events: events ?? EMPTY_EVENTS,
      recurringRules: recurringRules ?? [],
      rangeStart: visibleRange.start,
      rangeEnd: visibleRange.end,
    });

    return projected.map(
      ({ event, occurrenceStart, occurrenceEnd, isOccurrence, sourceEventId }) => ({
        id: isOccurrence ? `${event.id}__${occurrenceStart.toISOString()}` : event.id,
        title: event.title,
        start: occurrenceStart.toISOString(),
        end: occurrenceEnd.toISOString(),
        color: event.calendarId ? calendarMap.get(event.calendarId)?.color || 'pri' : 'pri',
        allDay: event.allDay,
        description: event.description ?? undefined,
        location: event.location ?? undefined,
        calendarId: event.calendarId ?? undefined,
        // Optional metadata for your hover/click/drag handlers:
        sourceEventId,
        isOccurrence,
      }),
    ) as ScheduleEventData[];
  }, [events, recurringRules, calendarMap, visibleRange]);

  const handleViewChange = useCallback(
    (v: string) => {
      showSubViewPave(v);
    },
    [showSubViewPave],
  );

  const handleDateChange = useCallback((newDate: string) => {
    setDate(newDate);
  }, []);

  const handleEventUpdate = useCallback(
    ({
      eventId,
      newStart,
      newEnd,
    }: {
      eventId: string | number;
      newStart: string;
      newEnd: string;
    }) => {
      const currentEvents = useStoreEvent.getState().events;
      if (!currentEvents || !currentEvents.length) return;

      // 1. Resolve synthetic ID back to the source event UUID
      const targetId = getSourceEventId(eventId);
      if (!targetId) return;

      const sourceEvent = currentEvents.find((ev) => String(ev.id) === targetId);
      if (!sourceEvent) return;

      const renderedItem = eventItems.find((item) => String(item.id) === String(eventId));
      const oldStartMs = renderedItem
        ? new Date(renderedItem.start).getTime()
        : new Date(sourceEvent.start).getTime();

      const nextStartMs = new Date(newStart).getTime();
      const nextEndMs = new Date(newEnd).getTime();

      const deltaStartMs = nextStartMs - oldStartMs;
      const nextDurationMs = Math.max(0, nextEndMs - nextStartMs);

      const updatedStartIso = new Date(
        new Date(sourceEvent.start).getTime() + deltaStartMs,
      ).toISOString();
      const updatedEndIso = new Date(
        new Date(sourceEvent.start).getTime() + deltaStartMs + nextDurationMs,
      ).toISOString();
      const updatedAtStr = new Date().toISOString();

      setEvents(
        currentEvents.map((event) => {
          // 2. Match against targetId (the source event UUID)
          if (String(event.id) !== targetId) return event;
          return {
            ...event,
            start: updatedStartIso as any,
            end: updatedEndIso as any,
            syncStatus: SyncStatus.PENDING,
            updatedAt: updatedAtStr as any,
          };
        }),
      );
    },
    [eventItems, setEvents],
  );

  const dayViewProps = useMemo(
    () => ({
      intervalMinutes: 15,
      startScrollTime: '09:00:00',
      scrollAreaProps: {
        mah: `calc(100vh - ${SHELL_VALUES.FOOTER.HEIGHT.DESKTOP + 60}px)`,
      },
      withSubHourGridLines: false,
      renderEvent: (event: any, props: any) => (
        <HoverCard width={280} position="top" closeDelay={0}>
          <HoverCard.Target>
            <UnstyledButton {...props} />
          </HoverCard.Target>
          <HoverCard.Dropdown>
            <EventDetails event={event} />
          </HoverCard.Dropdown>
        </HoverCard>
      ),
    }),
    [],
  );

  const weekViewProps = useMemo(
    () => ({
      intervalMinutes: 30,
      startScrollTime: '09:00:00',
      scrollAreaProps: {
        mah: `calc(100vh - ${SHELL_VALUES.FOOTER.HEIGHT.DESKTOP + 62}px)`,
      },
      weekdayFormat: 'dd',
      highlightToday: true,
      withWeekendDays: true,
      withSubHourGridLines: false,
      renderEvent: (event: any, props: any) => (
        <HoverCard width={280} position="right" closeDelay={0}>
          <HoverCard.Target>
            <UnstyledButton {...props} />
          </HoverCard.Target>
          <HoverCard.Dropdown>
            <EventDetails event={event} />
          </HoverCard.Dropdown>
        </HoverCard>
      ),
    }),
    [],
  );

  const mobileMonthViewProps = useMemo(
    () => ({
      onSelectedDateChange: (value: string | null) => {
        if (value) {
          eventCrud.mobileSelectedDate.current = value; // or new Date(value) if your ref expects Date
        }
      },
      renderHeader: ({ defaultHeader }: { defaultHeader: React.ReactNode }) => (
        <Group justify="space-between" w="100%">
          <Group justify="space-between" flex="1">
            {defaultHeader}
          </Group>
          <ActionIcon
            variant="default"
            mx="sm"
            size="lg"
            onClick={eventCrud.handleCreateMobileEvent}
            aria-label="Create new event"
          >
            <IconPlus size={18} />
          </ActionIcon>
        </Group>
      ),
      styles: {
        mobileMonthViewHeader: { paddingLeft: 0, paddingRight: 0 },
        mobileMonthViewCalendar: { paddingLeft: 0, paddingRight: 0 },
        mobileMonthViewEventsList: { paddingLeft: 0, paddingRight: 0 },
      },
    }),
    [eventCrud.mobileSelectedDate, eventCrud.handleCreateMobileEvent],
  );

  const monthViewProps = useMemo(
    () =>
      ({
        withWeekNumbers: false,
        firstDayOfWeek: 1,
        renderEvent: (event: any, props: any) => {
          const { children, className, style, ...others } = props;
          return (
            <HoverCard width={280} position="right" closeDelay={0}>
              <HoverCard.Target>
                {isAllDayEvent(event) ? (
                  <UnstyledButton {...props} />
                ) : (
                  <UnstyledButton
                    {...others}
                    style={{
                      ...style,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 12,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      pointerEvents: 'all',
                      cursor: 'pointer',
                      paddingInline: 2,
                      fontWeight: 500,
                    }}
                  >
                    <Box
                      component="span"
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: 'var(--event-bg)',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ width: 28, flexShrink: 0 }}>
                      {dayjs(event.start).format('h:mm')}
                    </span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {event.title}
                    </span>
                  </UnstyledButton>
                )}
              </HoverCard.Target>
              <HoverCard.Dropdown>
                <EventDetails event={event} />
              </HoverCard.Dropdown>
            </HoverCard>
          );
        },
        withAgenda: undefined,
        withEventResize: undefined,
        onEventResize: undefined,
      }) as any,
    [],
  );

  const yearViewProps = useMemo(
    () =>
      ({
        firstDayOfWeek: 1,
        withAgenda: undefined,
        withEventsDragAndDrop: undefined,
        onEventDrop: undefined,
        withEventResize: undefined,
        onEventResize: undefined,
      }) as any,
    [],
  );

  if (events === undefined || calendars === undefined) {
    return <PartialLoading />;
  }

  if (!subViewValue) {
    return null;
  }

  return (
    <>
      <MemoSchedule
        withAgenda
        layout="responsive"
        events={eventItems}
        view={subViewValue as ScheduleViewLevel}
        onViewChange={handleViewChange}
        date={date}
        onDateChange={handleDateChange}
        withEventsDragAndDrop
        onEventDrop={handleEventUpdate}
        withEventResize
        onEventResize={handleEventUpdate}
        withDragSlotSelect
        onTimeSlotClick={eventCrud.scheduleHandlers.onTimeSlotClick}
        onAllDaySlotClick={eventCrud.scheduleHandlers.onAllDaySlotClick}
        onDayClick={eventCrud.scheduleHandlers.onDayClick}
        onSlotDragEnd={eventCrud.scheduleHandlers.onSlotDragEnd}
        onEventClick={eventCrud.scheduleHandlers.onEventClick}
        dayViewProps={dayViewProps}
        weekViewProps={weekViewProps}
        mobileMonthViewProps={mobileMonthViewProps}
        monthViewProps={monthViewProps}
        yearViewProps={yearViewProps}
      />

      <Modal opened={eventCrud.formOpened} onClose={eventCrud.closeForm} size="xl" padding={0}>
        <FormEvent
          modal={true}
          initialData={eventCrud.selectedEventData}
          onClose={eventCrud.closeForm}
        />
      </Modal>
    </>
  );
}

dayjs.extend(utc);

export interface ExpandRecurringEventsParams {
  events: any[];
  recurringRules: any[];
  rangeStart: Date | string;
  rangeEnd: Date | string;
  maxOccurrencesPerEvent?: number;
}

function addByRule(date: dayjs.Dayjs, frequency: string, interval: number): dayjs.Dayjs {
  const step = Math.max(1, interval || 1);
  switch (frequency) {
    case 'DAILY':
      return date.add(step, 'day');
    case 'WEEKLY':
      return date.add(step, 'week');
    case 'MONTHLY':
      return date.add(step, 'month');
    case 'ANNUALLY':
      return date.add(step, 'year');
    default:
      return date.add(step, 'day');
  }
}

export function expandRecurringEvents({
  events,
  recurringRules,
  rangeStart,
  rangeEnd,
  maxOccurrencesPerEvent = 500,
}: ExpandRecurringEventsParams) {
  const ruleMap = new Map<string, any>();
  for (const rule of recurringRules ?? []) {
    ruleMap.set(rule.id, rule);
  }

  const windowStart = dayjs(rangeStart).startOf('day');
  const windowEnd = dayjs(rangeEnd).endOf('day');
  const expanded: Array<{
    event: any;
    occurrenceStart: Date;
    occurrenceEnd: Date;
    isOccurrence: boolean;
    sourceEventId: string;
  }> = [];

  for (const event of events ?? []) {
    if (event.syncStatus === SyncStatus.DELETED) continue;

    const baseStart = dayjs(event.start);
    const baseEnd = dayjs(event.end);
    const durationMs = Math.max(0, baseEnd.valueOf() - baseStart.valueOf());

    const rule = event.recurringRuleId ? ruleMap.get(event.recurringRuleId) : null;

    if (!rule) {
      if (!baseEnd.isBefore(windowStart) && !baseStart.isAfter(windowEnd)) {
        expanded.push({
          event,
          occurrenceStart: baseStart.toDate(),
          occurrenceEnd: baseEnd.toDate(),
          isOccurrence: false,
          sourceEventId: event.id,
        });
      }
      continue;
    }

    const ruleEnd = rule.endDate ? dayjs(rule.endDate).endOf('day') : null;
    let currentStart = baseStart;
    let count = 0;

    while (count < maxOccurrencesPerEvent) {
      if (ruleEnd && currentStart.isAfter(ruleEnd)) break;
      if (currentStart.isAfter(windowEnd)) break;

      const currentEnd = dayjs(currentStart.valueOf() + durationMs);
      const overlapsWindow = !currentEnd.isBefore(windowStart) && !currentStart.isAfter(windowEnd);

      if (overlapsWindow) {
        expanded.push({
          event,
          occurrenceStart: currentStart.toDate(),
          occurrenceEnd: currentEnd.toDate(),
          isOccurrence: !currentStart.isSame(baseStart),
          sourceEventId: event.id,
        });
      }

      currentStart = addByRule(currentStart, rule.frequency, rule.interval);
      count += 1;
    }
  }

  return expanded;
}

const getSourceEventId = (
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
