'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2, XCircle, Download, Share2 } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  status: string;
  project_configs: {
    generated_script?: string;
  };
  project_outputs: Array<{
    video_url?: string;
    thumbnail_url?: string;
  }>;
  generation_jobs: Array<{
    job_type: string;
    status: string;
    progress: number;
  }>;
}

export default function ProjectPage() {
  const params = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [polling, setPolling] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await fetch(`/api/projects/${params.id}`);
        const data = await res.json();
        setProject(data);

        if (data.status === 'completed' || data.status === 'failed') {
          setPolling(false);
        }
      } catch (error) {
        console.error('Failed to fetch project:', error);
      }
    };

    fetchProject();

    if (polling) {
      const interval = setInterval(fetchProject, 5000);
      return () => clearInterval(interval);
    }
  }, [params.id, polling]);

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const getProgressValue = () => {
    if (project.status === 'completed') return 100;
    if (project.status === 'failed') return 0;

    const jobs = project.generation_jobs;
    const scriptJob = jobs.find((j) => j.job_type === 'script_gen');
    const imageJob = jobs.find((j) => j.job_type === 'image_gen');
    const videoJob = jobs.find((j) => j.job_type === 'video_gen');

    if (videoJob?.status === 'processing') return 75;
    if (imageJob?.status === 'completed' || scriptJob?.status === 'completed')
      return 50;
    return 25;
  };

  const getStatusMessage = () => {
    if (project.status === 'completed') return 'Video generation complete!';
    if (project.status === 'failed') return 'Video generation failed';

    const jobs = project.generation_jobs;
    const videoJob = jobs.find((j) => j.job_type === 'video_gen');

    if (videoJob?.status === 'processing')
      return 'Generating video... (This may take 5-10 minutes)';
    return 'Processing your request...';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Card className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Video Generation</h1>
            {project.status === 'completed' && (
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            )}
            {project.status === 'failed' && (
              <XCircle className="h-8 w-8 text-red-600" />
            )}
            {project.status === 'processing' && (
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            )}
          </div>

          {project.status === 'processing' && (
            <div className="space-y-4">
              <Progress value={getProgressValue()} className="h-3" />
              <p className="text-center font-medium">{getStatusMessage()}</p>
              <p className="text-sm text-gray-600 text-center">
                You can close this page and come back later. We'll keep working
                on your video.
              </p>
            </div>
          )}

          {project.status === 'completed' &&
            project.project_outputs[0]?.video_url && (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-semibold text-green-600">
                    ✓ Your Video is Ready!
                  </h2>
                  <p className="text-gray-600">
                    Your AI-generated video host presentation is complete
                  </p>
                </div>

                <video
                  src={project.project_outputs[0].video_url}
                  controls
                  className="w-full rounded-lg shadow-lg"
                  poster={project.project_outputs[0].thumbnail_url}
                />

                <div className="flex gap-4 justify-center">
                  <Button asChild size="lg">
                    <a
                      href={project.project_outputs[0].video_url}
                      download
                      className="flex items-center gap-2"
                    >
                      <Download className="h-5 w-5" />
                      Download Video
                    </a>
                  </Button>
                  <Button variant="outline" size="lg">
                    <Share2 className="h-5 w-5 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            )}

          {project.status === 'failed' && (
            <div className="text-center space-y-4">
              <XCircle className="h-16 w-16 text-red-600 mx-auto" />
              <h2 className="text-xl font-semibold text-red-600">
                Generation Failed
              </h2>
              <p className="text-gray-600">
                Something went wrong while generating your video. Please try
                again or contact support if the issue persists.
              </p>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          )}
        </Card>

        {project.project_configs?.generated_script && (
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Generated Script</h2>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="whitespace-pre-wrap text-gray-700">
                {project.project_configs.generated_script}
              </p>
            </div>
          </Card>
        )}

        {project.status === 'processing' && (
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Generation Progress</h2>
            <div className="space-y-3">
              {project.generation_jobs.map((job, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize">
                    {job.job_type.replace('_', ' ')}
                  </span>
                  <span
                    className={`text-sm ${
                      job.status === 'completed'
                        ? 'text-green-600'
                        : job.status === 'processing'
                        ? 'text-blue-600'
                        : 'text-gray-400'
                    }`}
                  >
                    {job.status === 'completed' ? '✓' : job.status === 'processing' ? '...' : '○'}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
