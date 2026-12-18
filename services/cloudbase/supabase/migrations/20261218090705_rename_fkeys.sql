-- RenameForeignKey
ALTER TABLE "atlas"."task_lists" RENAME CONSTRAINT "profile_id_fkey" TO "task_lists_profile_id_fkey";

-- RenameForeignKey
ALTER TABLE "atlas"."tasks" RENAME CONSTRAINT "profile_id_fkey" TO "tasks_profile_id_fkey";

-- RenameForeignKey
ALTER TABLE "meridianbyte"."folders" RENAME CONSTRAINT "profile_id_fkey" TO "folders_profile_id_fkey";

