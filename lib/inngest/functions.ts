import { inngest } from './client';
import { klingClient } from '../kling-client';
import { imageGenerator } from '../image-generator';
import { generateScriptWithImages } from '../script-generator';
import { createServiceClient } from '../supabase/server';

// Main video generation workflow
export const generateVideoWorkflow = inngest.createFunction(
  { id: 'generate-video-workflow' },
  { event: 'video/generate.requested' },
  async ({ event, step }) => {
    const { projectId } = event.data;
    const supabase = createServiceClient();

    // Step 1: Fetch project data
    const projectData = await step.run('fetch-project-data', async () => {
      const { data: project, error } = await supabase
        .from('projects')
        .select(`
          *,
          project_configs(*),
          model_photos(*),
          product_assets(*)
        `)
        .eq('id', projectId)
        .single();

      if (error) throw new Error(`Failed to fetch project: ${error.message}`);
      return project;
    });

    // Step 2: Generate script
    const script = await step.run('generate-script', async () => {
      const config = projectData.project_configs;
      const productImages = projectData.product_assets.map((a: any) => a.file_url);

      const generatedScript = await generateScriptWithImages({
        productDescription: config.product_description,
        personality: config.ai_personality,
        duration: config.video_duration || 60,
        productImages,
      });

      // Save script to database
      await supabase
        .from('project_configs')
        .update({ generated_script: generatedScript })
        .eq('project_id', projectId);

      // Log job
      await supabase.from('generation_jobs').insert({
        project_id: projectId,
        job_type: 'script_gen',
        status: 'completed',
        result_data: { script: generatedScript },
        completed_at: new Date().toISOString(),
      });

      return generatedScript;
    });

    // Step 3: Generate background image (optional)
    const backgroundImage = await step.run('generate-background', async () => {
      const config = projectData.project_configs;

      if (config.background_style === 'generated') {
        try {
          const prompt = `Professional product showcase background for ${config.product_description}, studio lighting, clean aesthetic, suitable for video background`;

          const result = await imageGenerator.generateImage({
            prompt,
            width: 1920,
            height: 1080,
          });

          // Log job
          await supabase.from('generation_jobs').insert({
            project_id: projectId,
            job_type: 'image_gen',
            status: 'completed',
            result_data: { image_url: result.imageUrl },
            completed_at: new Date().toISOString(),
          });

          return result.imageUrl;
        } catch (error: any) {
          console.error('Background generation failed:', error);
          // Fall back to product image
          return projectData.product_assets[0]?.file_url || null;
        }
      }

      // Use uploaded product image as background
      return projectData.product_assets[0]?.file_url || null;
    });

    // Step 4: Create video prompt for Kling
    const videoPrompt = await step.run('create-video-prompt', async () => {
      const config = projectData.project_configs;

      return `A professional ${config.ai_personality} presenting ${config.product_description}.
Realistic human movements, engaging gestures, speaking to camera.
High quality production, professional lighting, confident delivery.`;
    });

    // Step 5: Generate video with Kling
    const videoTaskId = await step.run('generate-video', async () => {
      // Use image-to-video if we have a model photo
      const modelPhoto = projectData.model_photos[0];

      let taskId: string;

      if (modelPhoto) {
        const result = await klingClient.createImageToVideo(
          modelPhoto.file_url,
          videoPrompt
        );
        taskId = result.taskId;
      } else {
        const result = await klingClient.createVideoTask({
          mode: 'pro',
          prompt: videoPrompt,
          duration: 10,
          aspect_ratio: '16:9',
        });
        taskId = result.taskId;
      }

      // Store job info
      await supabase.from('generation_jobs').insert({
        project_id: projectId,
        job_type: 'video_gen',
        status: 'processing',
        external_job_id: taskId,
        started_at: new Date().toISOString(),
      });

      return taskId;
    });

    // Step 6: Poll for video completion
    const finalVideo = await step.run('poll-video-completion', async () => {
      const result = await klingClient.pollTaskCompletion(videoTaskId);

      // Update job status
      await supabase
        .from('generation_jobs')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          result_data: { video_url: result.video_url },
        })
        .eq('external_job_id', videoTaskId);

      return result.video_url;
    });

    // Step 7: Save final output
    await step.run('save-output', async () => {
      await supabase.from('project_outputs').insert({
        project_id: projectId,
        video_url: finalVideo,
      });

      await supabase
        .from('projects')
        .update({ status: 'completed', updated_at: new Date().toISOString() })
        .eq('id', projectId);
    });

    return { videoUrl: finalVideo };
  }
);

// Handle failures
export const handleVideoGenerationFailure = inngest.createFunction(
  { id: 'handle-video-failure' },
  { event: 'video/generate.failed' },
  async ({ event }) => {
    const { projectId, error } = event.data;
    const supabase = createServiceClient();

    await supabase
      .from('projects')
      .update({ status: 'failed', updated_at: new Date().toISOString() })
      .eq('id', projectId);

    await supabase.from('generation_jobs').insert({
      project_id: projectId,
      job_type: 'video_gen',
      status: 'failed',
      error_message: error,
    });
  }
);
