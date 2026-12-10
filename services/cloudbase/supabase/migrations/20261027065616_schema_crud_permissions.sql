-- supabase/migrations/20261027065616_schema_crud_permissions.sql

-- ==========================================
-- 1. MERIDIANBYTE SCHEMA (Shared, Public Read-Only)
-- ==========================================

-- Allow authenticated users to use the schema (anon should NOT have access here)
GRANT USAGE ON SCHEMA meridianbyte TO authenticated;

-- Grant full CRUD permissions on existing tables to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA meridianbyte TO authenticated;

-- Ensure future tables created in 'meridianbyte' give full CRUD to authenticated users
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA meridianbyte
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

-- Also grant usage on any sequences (like auto-incrementing IDs) in 'meridianbyte' to authenticated users
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA meridianbyte TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA meridianbyte
GRANT USAGE, SELECT ON SEQUENCES TO authenticated;


-- ==========================================
-- 2. CMS_WEB SCHEMA (Shared, Public Read-Only)
-- ==========================================

-- Allow anyone (anon + authenticated) to see/use the schema
GRANT USAGE ON SCHEMA cms_web TO anon, authenticated;

-- Allow everyone to read existing tables
GRANT SELECT ON ALL TABLES IN SCHEMA cms_web TO anon, authenticated;

-- Ensure future tables created by Payload CMS automatically grant read access to users
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA cms_web
GRANT SELECT ON TABLES TO anon, authenticated;


-- ==========================================
-- 3. WEB SCHEMA (User Data, Full Authenticated CRUD)
-- ==========================================

-- Allow authenticated users to use the schema (anon should NOT have access here)
GRANT USAGE ON SCHEMA web TO authenticated;

-- Grant full CRUD permissions on existing tables to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA web TO authenticated;

-- Ensure future tables created in 'web' give full CRUD to authenticated users
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA web
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

-- Also grant usage on any sequences (like auto-incrementing IDs) in 'web' to authenticated users
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA web TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA web
GRANT USAGE, SELECT ON SEQUENCES TO authenticated;

-- ==========================================
-- 4. ATLAS SCHEMA (Shared, Public Read-Only)
-- ==========================================

-- Allow authenticated users to use the schema (anon should NOT have access here)
GRANT USAGE ON SCHEMA atlas TO authenticated;

-- Grant full CRUD permissions on existing tables to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA atlas TO authenticated;

-- Ensure future tables created in 'atlas' give full CRUD to authenticated users
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA atlas
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

-- Also grant usage on any sequences (like auto-incrementing IDs) in 'atlas' to authenticated users
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA atlas TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA atlas
GRANT USAGE, SELECT ON SEQUENCES TO authenticated;
