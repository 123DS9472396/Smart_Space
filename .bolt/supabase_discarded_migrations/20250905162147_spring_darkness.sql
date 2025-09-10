@@ .. @@
 -- Enable RLS
 ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
 
+-- Grant SELECT permission to anonymous role
+GRANT SELECT ON TABLE warehouses TO anon;
+
 -- Drop existing policies if they exist
 DROP POLICY IF EXISTS "Anyone can read approved warehouses" ON warehouses;