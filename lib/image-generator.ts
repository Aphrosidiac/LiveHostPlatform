interface ImageGenRequest {
  prompt: string;
  negative_prompt?: string;
  width?: number;
  height?: number;
  num_inference_steps?: number;
  guidance_scale?: number;
}

class ImageGenerator {
  private bananaApiKey: string;
  private modelKey: string;
  private replicateApiKey: string;

  constructor() {
    this.bananaApiKey = process.env.BANANA_API_KEY || '';
    this.modelKey = process.env.BANANA_MODEL_KEY || '';
    this.replicateApiKey = process.env.REPLICATE_API_KEY || '';
  }

  async generateImage(request: ImageGenRequest): Promise<{ imageUrl: string }> {
    // Try Replicate first if API key is available, otherwise try Banana
    if (this.replicateApiKey) {
      return this.generateWithReplicate(request.prompt, request);
    } else if (this.bananaApiKey && this.modelKey) {
      return this.generateWithBanana(request);
    } else {
      throw new Error('No image generation API keys configured');
    }
  }

  private async generateWithBanana(request: ImageGenRequest): Promise<{ imageUrl: string }> {
    const response = await fetch('https://api.banana.dev/start/v4', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        apiKey: this.bananaApiKey,
        modelKey: this.modelKey,
        modelInputs: {
          prompt: request.prompt,
          negative_prompt: request.negative_prompt || 'blurry, low quality, distorted',
          width: request.width || 1024,
          height: request.height || 1024,
          num_inference_steps: request.num_inference_steps || 30,
          guidance_scale: request.guidance_scale || 7.5,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Banana API error: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();

    // Poll for result
    const result = await this.pollBananaResult(data.callID);
    return { imageUrl: result.modelOutputs.image_url };
  }

  private async pollBananaResult(callId: string, maxAttempts = 30): Promise<any> {
    for (let i = 0; i < maxAttempts; i++) {
      const response = await fetch('https://api.banana.dev/check/v4', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: this.bananaApiKey,
          callID: callId,
        }),
      });

      const data = await response.json();

      if (data.finished) {
        return data;
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    throw new Error('Image generation timeout');
  }

  async generateWithReplicate(
    prompt: string,
    options?: Partial<ImageGenRequest>
  ): Promise<{ imageUrl: string }> {
    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${this.replicateApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        version: 'black-forest-labs/flux-schnell',
        input: {
          prompt: prompt,
          num_outputs: 1,
          aspect_ratio: options?.width && options?.height
            ? `${options.width}:${options.height}`
            : '1:1',
          output_format: 'png',
          output_quality: 90,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Replicate API error: ${response.statusText} - ${errorText}`);
    }

    const prediction = await response.json();

    // Poll for completion
    let result = prediction;
    let attempts = 0;
    const maxAttempts = 60;

    while (
      result.status !== 'succeeded' &&
      result.status !== 'failed' &&
      attempts < maxAttempts
    ) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const pollResponse = await fetch(prediction.urls.get, {
        headers: {
          'Authorization': `Token ${this.replicateApiKey}`,
        },
      });
      result = await pollResponse.json();
      attempts++;
    }

    if (result.status === 'failed') {
      throw new Error(`Image generation failed: ${result.error}`);
    }

    if (result.status !== 'succeeded') {
      throw new Error('Image generation timeout');
    }

    return { imageUrl: result.output[0] };
  }
}

export const imageGenerator = new ImageGenerator();
