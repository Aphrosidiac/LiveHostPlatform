import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { inngest } from '@/lib/inngest/client';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const projectId = params.id;

  // Validate project has required data
  const { data: project } = await supabase
    .from('projects')
    .select(`
      *,
      project_configs(*),
      product_assets(*)
    `)
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single();

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  const config = project.project_configs;

  if (!config?.product_description || !config?.ai_personality) {
    return NextResponse.json(
      { error: 'Missing required configuration' },
      { status: 400 }
    );
  }

  // Update status
  await supabase
    .from('projects')
    .update({ status: 'processing', updated_at: new Date().toISOString() })
    .eq('id', projectId);

  // Trigger Inngest workflow
  await inngest.send({
    name: 'video/generate.requested',
    data: { projectId },
  });

  return NextResponse.json({ success: true, projectId });
}
