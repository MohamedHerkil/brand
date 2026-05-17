-- Create the products table for WA RIIIDER
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price NUMERIC NOT NULL,
    "originalPrice" NUMERIC,
    image TEXT NOT NULL,
    images TEXT[] NOT NULL DEFAULT '{}',
    rating NUMERIC NOT NULL DEFAULT 5.0,
    reviews INTEGER NOT NULL DEFAULT 0,
    badge TEXT,
    color TEXT,
    "colorHex" TEXT,
    sizes TEXT[] NOT NULL DEFAULT '{}',
    description TEXT,
    features TEXT[] NOT NULL DEFAULT '{}',
    material TEXT,
    care TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Set up Row Level Security (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Products are viewable by everyone" ON public.products
    FOR SELECT USING (true);

-- Only admins (or those with service_role key) can insert/update/delete
CREATE POLICY "Products are insertable by admins only" ON public.products
    FOR INSERT WITH CHECK (false);

CREATE POLICY "Products are updatable by admins only" ON public.products
    FOR UPDATE USING (false);

CREATE POLICY "Products are deletable by admins only" ON public.products
    FOR DELETE USING (false);
