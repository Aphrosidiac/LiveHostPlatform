import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

interface ScriptRequest {
  productDescription: string;
  personality: string;
  duration: number; // seconds
  productImages?: string[]; // URLs for vision analysis
}

export async function generateProductScript(request: ScriptRequest): Promise<string> {
  const wordsPerMinute = 150;
  const targetWords = Math.floor((request.duration / 60) * wordsPerMinute);

  const prompt = `You are a professional video script writer creating a product demonstration script.

PRODUCT DESCRIPTION:
${request.productDescription}

HOST PERSONALITY:
${request.personality}

REQUIREMENTS:
- Duration: ${request.duration} seconds (approximately ${targetWords} words)
- Natural, conversational spoken language
- Highlight key features and benefits
- Include emotional appeal and storytelling
- End with clear call-to-action
- Match the host personality tone
- NO stage directions, camera angles, or scene descriptions
- ONLY spoken dialogue that sounds natural when read aloud

FORMAT:
Return ONLY the script text without any labels, markers, or formatting.
`;

  const messages: Anthropic.MessageParam[] = [
    {
      role: 'user',
      content: prompt,
    },
  ];

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 2000,
    messages,
  });

  const textContent = response.content.find(block => block.type === 'text');
  if (!textContent || textContent.type !== 'text') {
    throw new Error('No text content in response');
  }

  return textContent.text;
}

// Enhanced version with image analysis
export async function generateScriptWithImages(request: ScriptRequest): Promise<string> {
  if (!request.productImages || request.productImages.length === 0) {
    return generateProductScript(request);
  }

  const wordsPerMinute = 150;
  const targetWords = Math.floor((request.duration / 60) * wordsPerMinute);

  // First, analyze the images
  const imageAnalysisPrompt = `Analyze these product images and describe:
1. Key visual features and details
2. Product presentation and context
3. Notable benefits shown visually
4. Emotional appeal in the imagery

Keep it concise and factual.`;

  const imageContent: Anthropic.MessageParam = {
    role: 'user',
    content: [
      {
        type: 'text',
        text: imageAnalysisPrompt,
      },
      ...request.productImages.slice(0, 3).map(url => ({
        type: 'image' as const,
        source: {
          type: 'url' as const,
          url,
        },
      })),
    ],
  };

  const analysisResponse = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 1000,
    messages: [imageContent],
  });

  const analysisText = analysisResponse.content.find(block => block.type === 'text');
  const imageAnalysis = analysisText && analysisText.type === 'text' ? analysisText.text : '';

  // Then generate script with image insights
  const scriptPrompt = `You are a professional video script writer creating a product demonstration script.

PRODUCT DESCRIPTION:
${request.productDescription}

VISUAL ANALYSIS:
${imageAnalysis}

HOST PERSONALITY:
${request.personality}

REQUIREMENTS:
- Duration: ${request.duration} seconds (approximately ${targetWords} words)
- Natural, conversational spoken language
- Reference visual elements from the images
- Highlight key features and benefits
- Include emotional appeal and storytelling
- End with clear call-to-action
- Match the host personality tone
- NO stage directions, camera angles, or scene descriptions
- ONLY spoken dialogue that sounds natural when read aloud

FORMAT:
Return ONLY the script text without any labels, markers, or formatting.`;

  const scriptResponse = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 2000,
    messages: [
      {
        role: 'user',
        content: scriptPrompt,
      },
    ],
  });

  const scriptContent = scriptResponse.content.find(block => block.type === 'text');
  if (!scriptContent || scriptContent.type !== 'text') {
    throw new Error('No text content in response');
  }

  return scriptContent.text;
}
