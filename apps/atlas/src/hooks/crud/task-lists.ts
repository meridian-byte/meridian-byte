import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabaseClient } from '@repo/cloudbase';
import { TaskList } from '@repo/db';
import { useStoreAuth } from '@repo/store';
import { mapKeysToSnake, mapRowsToCamel } from '@repo/utils';
import { TaskListGet } from '@atlas/types/models/task-list';

export const useCrudTaskLists = () => {
  const session = useStoreAuth((s) => s.session);
  const queryClient = useQueryClient();

  const {
    data: taskLists,
    error,
    isLoading,
  } = useQuery({
    queryKey: ['task_lists'],
    queryFn: async () => {
      const { data, error } = await supabaseClient
        .schema('atlas')
        .from('task_lists')
        .select('id, title, description, color, folder_id, created_at, updated_at')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // normalize to camelCase to match your Prisma Task shape
      return mapRowsToCamel(data) as TaskListGet[];
    },
  });

  const addTaskListMutation = useMutation({
    mutationFn: async (newTaskListValues?: Partial<TaskList>) => {
      if (!session) throw new Error('You must be logged in to create a taskList.');

      const now = new Date().toISOString();
      const payload = mapKeysToSnake({
        title: newTaskListValues?.title || 'New Task List',
        description: newTaskListValues?.description || null,
        color: newTaskListValues?.color || null,
        folderId: newTaskListValues?.folderId || null,
        profileId: session.user.id,
        createdAt: newTaskListValues?.createdAt || now,
        updatedAt: newTaskListValues?.updatedAt || now,
      });

      const { data, error } = await supabaseClient
        .schema('atlas')
        .from('task_lists')
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task_lists'] });
    },
  });

  const editTaskListMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<TaskList> }) => {
      if (!session) throw new Error('You must be logged in to edit a taskList.');
      if (!id) throw new Error('A valid taskList id is required to edit.');

      const payload = mapKeysToSnake({
        ...(updates.title !== undefined && { title: updates.title }),
        ...(updates.description !== undefined && { description: updates.description }),
        ...(updates.color !== undefined && { color: updates.color }),
        ...(updates.folderId !== undefined && { folderId: updates.folderId || null }),
        updatedAt: new Date().toISOString(),
      });

      const { data, error } = await supabaseClient
        .schema('atlas')
        .from('task_lists')
        .update(payload)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task_lists'] });
    },
  });

  const deleteTaskListMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!session) throw new Error('You must be logged in to delete a taskList.');
      if (!id) throw new Error('A valid taskList id is required to delete.');

      const { error } = await supabaseClient
        .schema('atlas')
        .from('task_lists')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task_lists'] });
    },
  });

  return {
    session,
    data: taskLists ?? [],
    error,
    loading: isLoading,
    addTaskList: addTaskListMutation.mutateAsync,
    isAddingTaskList: addTaskListMutation.isPending,
    editTaskList: editTaskListMutation.mutateAsync,
    isEditingTaskList: editTaskListMutation.isPending,
    deleteTaskList: deleteTaskListMutation.mutateAsync,
    isDeletingTaskList: deleteTaskListMutation.isPending,
  };
};
