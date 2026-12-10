import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabaseClient } from '@repo/cloudbase';
import { TaskList } from '@repo/db';
import { useStoreAuth } from '@repo/store';

export const useCrudTaskLists = () => {
  const session = useStoreAuth((s) => s.session);
  const queryClient = useQueryClient();

  // 1. Fetching data with automatic caching and background sync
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
        .select('id, title, description, color')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  // 2. Mutation for adding a taskList (automatically updates cache everywhere)
  const addTaskListMutation = useMutation({
    mutationFn: async (newTaskListValues?: Partial<TaskList>) => {
      if (!session) throw new Error('You must be logged in to create a taskList.');

      const now = new Date();
      const { data, error } = await supabaseClient
        .schema('atlas')
        .from('task_lists')
        .insert({
          title: newTaskListValues?.title || 'New List',
          description: newTaskListValues?.description,
          color: newTaskListValues?.color,
          created_at: newTaskListValues?.createdAt || now,
          updated_at: newTaskListValues?.updatedAt || now,
          profile_id: session.user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Instantly invalidates and refetches the key across ALL components using it!
      queryClient.invalidateQueries({ queryKey: ['task_lists'] });
    },
  });

  // 3. Mutation for editing an existing taskList by id
  const editTaskListMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<TaskList> }) => {
      if (!session) throw new Error('You must be logged in to edit a taskList.');
      if (!id) throw new Error('A valid taskList id is required to edit.');

      const { data, error } = await supabaseClient
        .schema('atlas')
        .from('task_lists')
        .update({
          ...(updates.title !== undefined && { title: updates.title }),
          ...(updates.description !== undefined && { description: updates.description }),
          ...(updates.color !== undefined && { color: updates.color }),
          updated_at: new Date(),
        })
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

  // 4. Mutation for deleting a taskList by id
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
    data: taskLists || [],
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
