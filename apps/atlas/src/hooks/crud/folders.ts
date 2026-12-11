import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabaseClient } from '@repo/cloudbase';
import { Folder } from '@repo/db';
import { useStoreAuth } from '@repo/store';
import { mapKeysToSnake, mapRowsToCamel } from '@repo/utils';
import { FolderGet } from '@repo/types';

export const useCrudFolders = () => {
  const session = useStoreAuth((s) => s.session);
  const queryClient = useQueryClient();

  // 1. Fetching data with automatic caching and background sync
  const {
    data: folders,
    error,
    isLoading,
  } = useQuery({
    queryKey: ['folders'],
    queryFn: async () => {
      const { data, error } = await supabaseClient
        .schema('meridianbyte')
        .from('folders')
        .select('id, name, folder_id, created_at, updated_at')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // normalize to camelCase to match your Prisma Task shape
      return mapRowsToCamel(data) as FolderGet[];
    },
  });

  // 2. Mutation for adding a folder (automatically updates cache everywhere)
  const addFolderMutation = useMutation({
    mutationFn: async (newFolderValues?: Partial<Folder>) => {
      if (!session) throw new Error('You must be logged in to create a folder.');

      const now = new Date().toISOString();
      const payload = mapKeysToSnake({
        name: newFolderValues?.name || 'New Folder',
        folderId: newFolderValues?.folderId || null,
        profileId: session.user.id,
        createdAt: newFolderValues?.createdAt || now,
        updatedAt: newFolderValues?.updatedAt || now,
      });

      const { data, error } = await supabaseClient
        .schema('meridianbyte')
        .from('folders')
        .insert(payload)
        .select();

      if (error) throw error;
      return data[0];
    },
    onSuccess: () => {
      // Instantly invalidates and refetches items across ALL components using it!
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  // 3. Mutation for editing an existing folder by id
  const editFolderMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Folder> }) => {
      if (!session) throw new Error('You must be logged in to edit a folder.');
      if (!id) throw new Error('A valid folder id is required to edit.');

      const payload = mapKeysToSnake({
        ...(updates.name !== undefined && { name: updates.name }),
        ...(updates.folderId !== undefined && { folderId: updates.folderId || null }),
        updatedAt: new Date().toISOString(),
      });

      const { data, error } = await supabaseClient
        .schema('meridianbyte')
        .from('folders')
        .update(payload)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  // 4. Mutation for deleting a folder by id
  const deleteFolderMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!session) throw new Error('You must be logged in to delete a folder.');
      if (!id) throw new Error('A valid folder id is required to delete.');

      const { error } = await supabaseClient
        .schema('meridianbyte')
        .from('folders')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  return {
    session,
    data: folders ?? [],
    error,
    loading: isLoading,
    addFolder: addFolderMutation.mutateAsync,
    isAddingFolder: addFolderMutation.isPending,
    editFolder: editFolderMutation.mutateAsync,
    isEditingFolder: editFolderMutation.isPending,
    deleteFolder: deleteFolderMutation.mutateAsync,
    isDeletingFolder: deleteFolderMutation.isPending,
  };
};
