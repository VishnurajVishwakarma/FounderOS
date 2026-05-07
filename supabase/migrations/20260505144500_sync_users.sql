INSERT INTO public.users (id, email, full_name)
SELECT id, email, raw_user_meta_data->>'full_name' 
FROM auth.users
ON CONFLICT (id) DO NOTHING;
