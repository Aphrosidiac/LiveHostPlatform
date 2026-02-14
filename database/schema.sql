-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT,
    full_name TEXT,
    credits INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE public.projects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    status TEXT DEFAULT 'draft', -- draft, processing, completed, failed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Model photos
CREATE TABLE public.model_photos (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_size INTEGER,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product assets
CREATE TABLE public.product_assets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_size INTEGER,
    asset_type TEXT DEFAULT 'image', -- image, video
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project configuration
CREATE TABLE public.project_configs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE UNIQUE,
    product_description TEXT,
    ai_personality TEXT,
    video_duration INTEGER DEFAULT 60, -- seconds
    voice_id TEXT,
    background_style TEXT, -- product, custom, generated
    generated_script TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Generation jobs
CREATE TABLE public.generation_jobs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    job_type TEXT NOT NULL, -- avatar_gen, script_gen, video_gen, image_gen
    status TEXT DEFAULT 'pending', -- pending, processing, completed, failed
    progress INTEGER DEFAULT 0,
    external_job_id TEXT, -- ID from Kling/Banana
    result_data JSONB,
    error_message TEXT,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Final outputs
CREATE TABLE public.project_outputs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    video_url TEXT,
    thumbnail_url TEXT,
    duration INTEGER,
    file_size INTEGER,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security (RLS) Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.model_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generation_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_outputs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Projects policies
CREATE POLICY "Users can view own projects" ON public.projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create projects" ON public.projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON public.projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON public.projects
    FOR DELETE USING (auth.uid() = user_id);

-- Model photos policies
CREATE POLICY "Users can view own model photos" ON public.model_photos
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = model_photos.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert model photos" ON public.model_photos
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete model photos" ON public.model_photos
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = model_photos.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Product assets policies
CREATE POLICY "Users can view own product assets" ON public.product_assets
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = product_assets.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert product assets" ON public.product_assets
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete product assets" ON public.product_assets
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = product_assets.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Project configs policies
CREATE POLICY "Users can view own configs" ON public.project_configs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_configs.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert configs" ON public.project_configs
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update own configs" ON public.project_configs
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_configs.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Generation jobs policies
CREATE POLICY "Users can view own jobs" ON public.generation_jobs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = generation_jobs.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert jobs" ON public.generation_jobs
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update own jobs" ON public.generation_jobs
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = generation_jobs.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Project outputs policies
CREATE POLICY "Users can view own outputs" ON public.project_outputs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_outputs.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert outputs" ON public.project_outputs
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Indexes for performance
CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_model_photos_project_id ON public.model_photos(project_id);
CREATE INDEX idx_product_assets_project_id ON public.product_assets(project_id);
CREATE INDEX idx_generation_jobs_project_id ON public.generation_jobs(project_id);
CREATE INDEX idx_generation_jobs_status ON public.generation_jobs(status);
CREATE INDEX idx_project_outputs_project_id ON public.project_outputs(project_id);
