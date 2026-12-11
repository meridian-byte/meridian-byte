import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabaseClient } from '@repo/cloudbase';
import { Task } from '@repo/db';
import { useStoreAuth } from '@repo/store';
import { mapKeysToSnake, mapRowsToCamel } from '@repo/utils';
import { TaskGet } from '@atlas/types/models/task';

export const useCrudTasks = () => {
  const session = useStoreAuth((s) => s.session);
  const queryClient = useQueryClient();

  // 1. Fetching data with automatic caching and background sync
  const {
    data: tasks,
    error,
    isLoading,
  } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const { data, error } = await supabaseClient
        .schema('atlas')
        .from('tasks')
        .select(
          'id, title, description, due_date, complete, priority, task_list_id, created_at, updated_at',
        )
        .order('created_at', { ascending: false });

      if (error) throw error;

      // normalize to camelCase to match your Prisma Task shape
      return mapRowsToCamel(data) as TaskGet[];
    },
  });

  // 2. Mutation for adding a task (automatically updates cache everywhere)
  const addTaskMutation = useMutation({
    mutationFn: async (newTaskValues?: Partial<Task>) => {
      if (!session) throw new Error('You must be logged in to create a task.');

      const now = new Date().toISOString();

      const payload = mapKeysToSnake({
        title: newTaskValues?.title || 'New task',
        description: newTaskValues?.description || null,
        dueDate: newTaskValues?.dueDate || null,
        complete: newTaskValues?.complete || false,
        priority: newTaskValues?.priority || 'NOT_URGENT_UNIMPORTANT',
        taskListId: newTaskValues?.taskListId || null,
        profileId: session.user.id,
        createdAt: newTaskValues?.createdAt || now,
        updatedAt: newTaskValues?.updatedAt || now,
      });

      const { data, error } = await supabaseClient
        .schema('atlas')
        .from('tasks')
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // 3. Mutation for editing an existing task by id
  const editTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Task> }) => {
      if (!session) throw new Error('You must be logged in to edit a task.');
      if (!id) throw new Error('A valid task id is required to edit.');

      const { data, error } = await supabaseClient
        .schema('atlas')
        .from('tasks')
        .update({
          ...(updates.title !== undefined && { title: updates.title }),
          ...(updates.description !== undefined && { description: updates.description }),
          ...(updates.dueDate !== undefined && { due_date: updates.dueDate || null }),
          ...(updates.complete !== undefined && { complete: updates.complete }),
          ...(updates.priority !== undefined && { priority: updates.priority }),
          ...(updates.taskListId !== undefined && { task_list_id: updates.taskListId || null }),
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // 4. Mutation for deleting a task by id
  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!session) throw new Error('You must be logged in to delete a task.');
      if (!id) throw new Error('A valid task id is required to delete.');

      const { error } = await supabaseClient.schema('atlas').from('tasks').delete().eq('id', id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  return {
    session,
    data: tasks || [],
    error,
    loading: isLoading,
    addTask: addTaskMutation.mutateAsync,
    isAddingTask: addTaskMutation.isPending,
    editTask: editTaskMutation.mutateAsync,
    isEditingTask: editTaskMutation.isPending,
    deleteTask: deleteTaskMutation.mutateAsync,
    isDeletingTask: deleteTaskMutation.isPending,
  };
};
