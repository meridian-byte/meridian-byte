-- supabase/migrations/20261027092658_init_rls.sql

-- Enable RLS on profiles
ALTER TABLE IF EXISTS meridianbyte.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
ON meridianbyte.profiles
FOR SELECT
USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
ON meridianbyte.profiles
FOR UPDATE
USING (id = auth.uid())
WITH CHECK (id = auth.uid());


-- Enable RLS on workspaces
ALTER TABLE IF EXISTS meridianbyte.workspaces ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own workspaces"
ON meridianbyte.workspaces
FOR ALL
USING (profile_id = auth.uid())
WITH CHECK (profile_id = auth.uid());


-- Enable RLS on folders
ALTER TABLE IF EXISTS meridianbyte.folders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own folders"
ON meridianbyte.folders
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM meridianbyte.workspaces w
    WHERE w.id = folders.workspace_id
      AND w.profile_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM meridianbyte.workspaces w
    WHERE w.id = folders.workspace_id
      AND w.profile_id = auth.uid()
  )
);


-- Enable RLS on task lists
ALTER TABLE IF EXISTS atlas.task_lists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own task lists"
ON atlas.task_lists
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM meridianbyte.workspaces w
    WHERE w.id = task_lists.workspace_id
      AND w.profile_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM meridianbyte.workspaces w
    WHERE w.id = task_lists.workspace_id
      AND w.profile_id = auth.uid()
  )
  AND (
    task_lists.folder_id IS NULL
    OR EXISTS (
      SELECT 1
      FROM meridianbyte.folders f
      JOIN meridianbyte.workspaces w ON w.id = f.workspace_id
      WHERE f.id = task_lists.folder_id
        AND f.workspace_id = task_lists.workspace_id
        AND w.profile_id = auth.uid()
    )
  )
);


-- Enable RLS on tasks
ALTER TABLE IF EXISTS atlas.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own tasks"
ON atlas.tasks
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM meridianbyte.workspaces w
    WHERE w.id = tasks.workspace_id
      AND w.profile_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM meridianbyte.workspaces w
    WHERE w.id = tasks.workspace_id
      AND w.profile_id = auth.uid()
  )
  AND (
    tasks.task_list_id IS NULL
    OR EXISTS (
      SELECT 1
      FROM atlas.task_lists tl
      JOIN meridianbyte.workspaces w ON w.id = tl.workspace_id
      WHERE tl.id = tasks.task_list_id
        AND tl.workspace_id = tasks.workspace_id
        AND w.profile_id = auth.uid()
    )
  )
);
