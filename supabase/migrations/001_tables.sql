CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  estate_id UUID REFERENCES estates(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

CREATE TABLE estates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

CREATE TABLE invite_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  estate_id UUID REFERENCES estates(id) ON DELETE CASCADE,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE estates ENABLE ROW LEVEL SECURITY;
ALTER TABLE invite_codes ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Create policies for estates
CREATE POLICY "Users can view estates they own or are member of" ON estates
  FOR SELECT USING (
    auth.uid() = owner_id OR
    id IN (SELECT estate_id FROM profiles WHERE id = auth.uid())
);

CREATE POLICY "Estate owners can update their estate" ON estates
  FOR UPDATE USING (auth.uid() = owner_id);

-- Create policies for invite codes
CREATE POLICY "Anyone can view invite codes for their estate" ON invite_codes
  FOR SELECT USING (
    estate_id IN (SELECT estate_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "Estate owners can insert invite codes" ON invite_codes
  FOR INSERT WITH CHECK (
    estate_id IN (SELECT estate_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "Estate owners can update invite codes" ON invite_codes
  FOR UPDATE USING (
    estate_id IN (SELECT estate_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "Estate owners can delete invite codes" ON invite_codes
  FOR DELETE USING (
    estate_id IN (SELECT estate_id FROM profiles WHERE id = auth.uid())
  );