-- Create user roles enum
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  age INTEGER,
  location TEXT,
  profile_image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create user roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Create pets_for_adoption table
CREATE TABLE public.pets_for_adoption (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  pet_name TEXT NOT NULL,
  pet_breed TEXT NOT NULL,
  pet_age INTEGER,
  pet_species TEXT NOT NULL,
  health_condition TEXT NOT NULL,
  is_vaccinated BOOLEAN DEFAULT FALSE,
  vaccination_proof_url TEXT,
  health_report_url TEXT,
  daily_food TEXT NOT NULL,
  walking_frequency TEXT NOT NULL,
  pet_location TEXT NOT NULL,
  pet_location_lat DECIMAL,
  pet_location_lng DECIMAL,
  owner_name TEXT NOT NULL,
  owner_age INTEGER NOT NULL,
  owner_location TEXT NOT NULL,
  owner_pet_image_url TEXT,
  amount DECIMAL(10,2),
  main_image_url TEXT NOT NULL,
  status TEXT DEFAULT 'pending_approval',
  is_approved BOOLEAN DEFAULT FALSE,
  is_adopted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.pets_for_adoption ENABLE ROW LEVEL SECURITY;

-- Create lost_pets table
CREATE TABLE public.lost_pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  pet_name TEXT NOT NULL,
  pet_breed TEXT NOT NULL,
  pet_age INTEGER,
  pet_species TEXT NOT NULL,
  description TEXT NOT NULL,
  lost_location TEXT NOT NULL,
  lost_location_lat DECIMAL NOT NULL,
  lost_location_lng DECIMAL NOT NULL,
  image_url TEXT NOT NULL,
  reward_amount DECIMAL(10,2),
  is_found BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.lost_pets ENABLE ROW LEVEL SECURITY;

-- Create found_pets table
CREATE TABLE public.found_pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  finder_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  pet_species TEXT NOT NULL,
  description TEXT NOT NULL,
  found_location TEXT NOT NULL,
  found_location_lat DECIMAL NOT NULL,
  found_location_lng DECIMAL NOT NULL,
  image_url TEXT NOT NULL,
  is_claimed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.found_pets ENABLE ROW LEVEL SECURITY;

-- Create hosting_pets table
CREATE TABLE public.hosting_pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  pet_name TEXT NOT NULL,
  pet_breed TEXT NOT NULL,
  pet_age INTEGER,
  pet_species TEXT NOT NULL,
  health_condition TEXT NOT NULL,
  is_vaccinated BOOLEAN DEFAULT FALSE,
  vaccination_proof_url TEXT,
  daily_food TEXT NOT NULL,
  walking_frequency TEXT NOT NULL,
  number_of_days INTEGER NOT NULL,
  amount_per_day DECIMAL(10,2) NOT NULL,
  pet_location TEXT NOT NULL,
  main_image_url TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  owner_age INTEGER NOT NULL,
  owner_location TEXT NOT NULL,
  is_hosted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.hosting_pets ENABLE ROW LEVEL SECURITY;

-- Create conversations table
CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_1_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  participant_2_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  pet_id UUID,
  pet_type TEXT CHECK (pet_type IN ('adoption', 'lost', 'found', 'hosting')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(participant_1_id, participant_2_id, pet_id, pet_type)
);

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Create messages table
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  message_text TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Create adoption_interests table
CREATE TABLE public.adoption_interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id UUID REFERENCES public.pets_for_adoption(id) ON DELETE CASCADE NOT NULL,
  interested_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'interested',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(pet_id, interested_user_id)
);

ALTER TABLE public.adoption_interests ENABLE ROW LEVEL SECURITY;

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES 
  ('pet-images', 'pet-images', true),
  ('pet-documents', 'pet-documents', false),
  ('profile-images', 'profile-images', true);

-- Storage RLS policies for pet-images
CREATE POLICY "Anyone can view pet images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'pet-images');

CREATE POLICY "Authenticated users can upload pet images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'pet-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own pet images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'pet-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own pet images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'pet-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage RLS policies for pet-documents
CREATE POLICY "Users can view their own pet documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'pet-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Authenticated users can upload pet documents"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'pet-documents' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their own pet documents"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'pet-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage RLS policies for profile-images
CREATE POLICY "Anyone can view profile images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profile-images');

CREATE POLICY "Users can upload their own profile images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own profile images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- RLS Policies for user_roles
CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for pets_for_adoption
CREATE POLICY "Anyone can view approved pets"
  ON public.pets_for_adoption FOR SELECT
  USING (is_approved = true OR owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can insert their own pets"
  ON public.pets_for_adoption FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own pets"
  ON public.pets_for_adoption FOR UPDATE
  USING (auth.uid() = owner_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can delete their own pets"
  ON public.pets_for_adoption FOR DELETE
  USING (auth.uid() = owner_id);

-- RLS Policies for lost_pets
CREATE POLICY "Anyone can view lost pets"
  ON public.lost_pets FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own lost pets"
  ON public.lost_pets FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own lost pets"
  ON public.lost_pets FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own lost pets"
  ON public.lost_pets FOR DELETE
  USING (auth.uid() = owner_id);

-- RLS Policies for found_pets
CREATE POLICY "Anyone can view found pets"
  ON public.found_pets FOR SELECT
  USING (true);

CREATE POLICY "Users can insert found pets"
  ON public.found_pets FOR INSERT
  WITH CHECK (auth.uid() = finder_id);

CREATE POLICY "Users can update their own found pets"
  ON public.found_pets FOR UPDATE
  USING (auth.uid() = finder_id);

CREATE POLICY "Users can delete their own found pets"
  ON public.found_pets FOR DELETE
  USING (auth.uid() = finder_id);

-- RLS Policies for hosting_pets
CREATE POLICY "Anyone can view hosting pets"
  ON public.hosting_pets FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own hosting pets"
  ON public.hosting_pets FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own hosting pets"
  ON public.hosting_pets FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own hosting pets"
  ON public.hosting_pets FOR DELETE
  USING (auth.uid() = owner_id);

-- RLS Policies for conversations
CREATE POLICY "Users can view their own conversations"
  ON public.conversations FOR SELECT
  USING (auth.uid() = participant_1_id OR auth.uid() = participant_2_id);

CREATE POLICY "Users can create conversations"
  ON public.conversations FOR INSERT
  WITH CHECK (auth.uid() = participant_1_id OR auth.uid() = participant_2_id);

-- RLS Policies for messages
CREATE POLICY "Users can view messages in their conversations"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      WHERE id = conversation_id
      AND (participant_1_id = auth.uid() OR participant_2_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages in their conversations"
  ON public.messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversations
      WHERE id = conversation_id
      AND (participant_1_id = auth.uid() OR participant_2_id = auth.uid())
    )
    AND sender_id = auth.uid()
  );

-- RLS Policies for adoption_interests
CREATE POLICY "Users can view all adoption interests"
  ON public.adoption_interests FOR SELECT
  USING (true);

CREATE POLICY "Users can create adoption interests"
  ON public.adoption_interests FOR INSERT
  WITH CHECK (auth.uid() = interested_user_id);

-- Create trigger for profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pets_for_adoption_updated_at BEFORE UPDATE ON public.pets_for_adoption
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lost_pets_updated_at BEFORE UPDATE ON public.lost_pets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_found_pets_updated_at BEFORE UPDATE ON public.found_pets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hosting_pets_updated_at BEFORE UPDATE ON public.hosting_pets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;