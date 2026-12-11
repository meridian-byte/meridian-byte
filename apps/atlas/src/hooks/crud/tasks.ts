import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabaseClient } from '@repo/cloudbase';
import { Task } from '@repo/db';
import { useStoreAuth } from '@repo/store';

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
        .select('id, title, description, due_date, complete, priority, task_list_id')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  // 2. Mutation for adding a task (automatically updates cache everywhere)
  const addTaskMutation = useMutation({
    mutationFn: async (newTaskValues?: Partial<Task>) => {
      if (!session) throw new Error('You must be logged in to create a task.');

      const now = new Date();
      const { data, error } = await supabaseClient
        .schema('atlas')
        .from('tasks')
        .insert({
          title: newTaskValues?.title || 'New List',
          description: newTaskValues?.description,
          dueDate: newTaskValues?.dueDate,
          complete: newTaskValues?.complete,
          priority: newTaskValues?.priority,
          taskListId: newTaskValues?.taskListId,
          profile_id: session.user.id,
          created_at: newTaskValues?.createdAt || now,
          updated_at: newTaskValues?.updatedAt || now,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Instantly invalidates and refetches items across ALL components using it!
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
          ...(updates.dueDate !== undefined && { dueDate: updates.dueDate }),
          ...(updates.complete !== undefined && { complete: updates.dueDate }),
          ...(updates.priority !== undefined && { priority: updates.dueDate }),
          ...(updates.taskListId !== undefined && { taskListId: updates.dueDate }),
          updated_at: new Date(),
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
