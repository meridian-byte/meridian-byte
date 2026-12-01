import { useStoreTask } from '../task';
import { useStoreSession } from '../session';
import { Frequency, Priority, TaskGet } from '@repo/types';
import { SyncStatus } from '@repo/types';
import { generateUUID, getNextDueDate } from '@repo/utils';
import { useStoreActiveItems } from '../active-items';
import { useViewModal } from '../../handler/view';
import { useStoreRecurringRule } from '../recurring-rule';

export const useTaskActions = () => {
  const session = useStoreSession((s) => s.session);
  const tasks = useStoreTask((s) => s.tasks);
  const addTask = useStoreTask((s) => s.addTask);
  const updateTask = useStoreTask((s) => s.updateTask);
  const deleteTask = useStoreTask((s) => s.deleteTask);
  const recurringRules = useStoreRecurringRule((s) => s.recurringRules);
  const activeWorkspace = useStoreActiveItems((s) => s.activeItems?.workspace);
  const { modalViewValue, closeModalView } = useViewModal();

  const taskCreate = (params?: Partial<TaskGet>) => {
    if (!session) return;
    if (!activeWorkspace) return;

    const id = generateUUID();
    const now = new Date();

    const newTask: TaskGet = {
      id: params?.id || id,
      title: params?.title || 'New Task',
      description: params?.description || null,
      complete: params?.complete ?? false,
      dueDate: !params?.dueDate ? null : (new Date(params.dueDate).toISOString() as any),
      priority: params?.priority || Priority.NOT_URGENT_UNIMPORTANT,
      recurringRuleId: params?.recurringRuleId || null,
      taskListId: params?.taskListId || null,
      workspaceId: params?.workspaceId || activeWorkspace.id,
      syncStatus: SyncStatus.PENDING,
      createdAt: new Date(params?.createdAt || now).toISOString() as any,
      updatedAt: new Date(params?.updatedAt || now).toISOString() as any,
    };

    addTask(newTask);

    return newTask;
  };

  const taskUpdate = (params: TaskGet) => {
    if (!session) return;
    if (!activeWorkspace) return;

    const now = new Date();

    const newTask: TaskGet = {
      ...params,
      recurringRuleId: params.recurringRuleId || null,
      taskListId: params.taskListId || null,
      dueDate: !params?.dueDate ? null : (new Date(params.dueDate).toISOString() as any),
      syncStatus: SyncStatus.PENDING,
      updatedAt: new Date(now).toISOString() as any,
    };

    updateTask(newTask);
  };

  const taskComplete = (task: TaskGet) => {
    if (!session || !activeWorkspace) return;

    const completedTask: TaskGet = {
      ...task,
      complete: true,
    };

    taskUpdate(completedTask);

    if (!task.recurringRuleId) {
      return completedTask;
    }

    const rule = recurringRules?.find((r) => r.id === task.recurringRuleId);
    if (!rule) {
      return completedTask;
    }

    const nextDueDate = getNextDueDate({
      dueDate: task.dueDate,
      frequency: rule.frequency as Frequency,
      interval: rule.interval,
      endDate: rule.endDate,
    });

    if (!nextDueDate) {
      return completedTask;
    }

    const targetDueTs = nextDueDate.getTime();
    const taskList: TaskGet[] = Array.isArray(tasks)
      ? tasks
      : tasks && typeof tasks === 'object'
        ? Object.values(tasks)
        : [];

    const alreadyExists = taskList.some(
      (existing) =>
        existing.syncStatus !== SyncStatus.DELETED &&
        existing.recurringRuleId === task.recurringRuleId &&
        toTimestamp(existing.dueDate) === targetDueTs,
    );

    if (alreadyExists) {
      return completedTask;
    }

    const nowIso = new Date().toISOString() as any;

    const nextTask = taskCreate({
      ...task,
      id: generateUUID(),
      complete: false,
      dueDate: nextDueDate.toISOString() as any,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    return nextTask ?? completedTask;
  };

  const taskDelete = (params: TaskGet) => {
    if (!session) return;
    if (!tasks) return;
    if (!activeWorkspace) return;

    const now = new Date();

    deleteTask({
      ...params,
      syncStatus: SyncStatus.DELETED,
      createdAt: new Date(params.createdAt).toISOString() as any,
      updatedAt: new Date(now).toISOString() as any,
    });

    if (!!modalViewValue) closeModalView();
  };

  return {
    taskCreate,
    taskUpdate,
    taskComplete,
    taskDelete,
  };
};

const toTimestamp = (value: Date | string | null | undefined): number | null => {
  if (!value) return null;
  const ts = new Date(value).getTime();
  return Number.isNaN(ts) ? null : ts;
};
