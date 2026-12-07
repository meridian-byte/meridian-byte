import { supabaseClient } from '@repo/cloudbase';

export const getFolders = async () => {
  // Perform the operation
  const { data, error } = await supabaseClient
    .schema('cms_meridianbyte')
    .from('folders')
    .select('id, title, created_at, updated_at')
    .order('created_at', { ascending: false });

  // Handle error
  if (error) {
    console.log('RLS or Database Error:', error);
    return { data: null, error };
  }

  return { data, error: null };
};

export const getFolder = async (folderId: string) => {
  // Perform the operation
  const { data, error } = await supabaseClient
    .schema('cms_meridianbyte')
    .from('folders')
    .select('id, title, created_at, updated_at')
    .eq('id', folderId)
    .maybeSingle();

  // Handle error
  if (error) {
    console.log('RLS or Database Error:', error.message);
    return { data: null, error };
  }

  return { data, error: null };
};
