CREATE TABLE blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  acres NUMERIC(10,2) NOT NULL CHECK (acres > 0),
  coffee_type TEXT,
  estate_id UUID REFERENCES estates(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- Enable RLS
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;

-- Create functions for blocks operations
CREATE OR REPLACE FUNCTION get_blocks_by_estate(p_estate_id UUID)
RETURNS TABLE(id UUID, name TEXT, acres NUMERIC, coffee_type TEXT)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT id, name, acres, coffee_type
  FROM blocks
  WHERE estate_id = p_estate_id
  ORDER BY name;
END;
$$;

CREATE OR REPLACE FUNCTION add_block(p_estate_id UUID, p_name TEXT, p_acres NUMERIC, p_coffee_type TEXT)
RETURNS UUID
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  new_id UUID;
BEGIN
  INSERT INTO blocks (name, acres, coffee_type, estate_id)
  VALUES (p_name, p_acres, p_coffee_type, p_estate_id)
  RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;

CREATE OR REPLACE FUNCTION update_block(p_block_id UUID, p_name TEXT, p_acres NUMERIC, p_coffee_type TEXT)
RETURNS VOID
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  UPDATE blocks
  SET name = p_name,
      acres = p_acres,
      coffee_type = p_coffee_type,
      updated_at = timezone('utc', now())
  WHERE id = p_block_id;
END;
$$;

-- Create policies for blocks
CREATE POLICY "Users can view blocks in their estates" ON blocks
  FOR SELECT USING (
    estate_id IN (SELECT estate_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "Estate owners can insert blocks" ON blocks
  FOR INSERT WITH CHECK (
    estate_id IN (SELECT estate_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "Estate owners can update blocks" ON blocks
  FOR UPDATE USING (
    estate_id IN (SELECT estate_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "Estate owners can delete blocks" ON blocks
  FOR DELETE USING (
    estate_id IN (SELECT estate_id FROM profiles WHERE id = auth.uid())
  );