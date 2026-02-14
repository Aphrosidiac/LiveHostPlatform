interface KlingVideoRequest {
  mode: 'std' | 'pro';
  prompt: string;
  negative_prompt?: string;
  cfg_scale?: number;
  image?: string; // base64 or URL for image-to-video
  duration?: 5 | 10; // seconds
  aspect_ratio?: '16:9' | '9:16' | '1:1';
}

interface KlingVideoResponse {
  task_id: string;
  status: 'processing' | 'completed' | 'failed';
  video_url?: string;
  error?: string;
}

class KlingClient {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.KLING_API_KEY!;
    this.baseUrl = process.env.KLING_API_URL || 'https://api.klingai.com/v1';
  }

  async createVideoTask(request: KlingVideoRequest): Promise<{ taskId: string }> {
    const response = await fetch(`${this.baseUrl}/videos/text2video`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Kling API error: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    return { taskId: data.task_id };
  }

  async createImageToVideo(imageUrl: string, prompt: string): Promise<{ taskId: string }> {
    const response = await fetch(`${this.baseUrl}/videos/image2video`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: imageUrl,
        prompt,
        mode: 'pro',
        duration: 5,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Kling API error: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    return { taskId: data.task_id };
  }

  async getTaskStatus(taskId: string): Promise<KlingVideoResponse> {
    const response = await fetch(`${this.baseUrl}/videos/tasks/${taskId}`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Kling API error: ${response.statusText} - ${errorText}`);
    }

    return await response.json();
  }

  async pollTaskCompletion(
    taskId: string,
    maxAttempts = 60,
    intervalMs = 10000
  ): Promise<KlingVideoResponse> {
    for (let i = 0; i < maxAttempts; i++) {
      const status = await this.getTaskStatus(taskId);

      if (status.status === 'completed') {
        return status;
      }

      if (status.status === 'failed') {
        throw new Error(status.error || 'Video generation failed');
      }

      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    throw new Error('Video generation timeout');
  }
}

export const klingClient = new KlingClient();
