'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Upload, X } from 'lucide-react';

export function CreateProjectForm() {
  const router = useRouter();
  const { toast } = useToast();

  const [projectId, setProjectId] = useState<string | null>(null);
  const [modelPhotos, setModelPhotos] = useState<File[]>([]);
  const [productImages, setProductImages] = useState<File[]>([]);
  const [productDescription, setProductDescription] = useState('');
  const [aiPersonality, setAiPersonality] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  // Model photos dropzone
  const modelDropzone = useDropzone({
    accept: { 'image/*': ['.jpg', '.jpeg', '.png'] },
    maxFiles: 10,
    onDrop: (files) => setModelPhotos(prev => [...prev, ...files]),
  });

  // Product images dropzone
  const productDropzone = useDropzone({
    accept: { 'image/*': ['.jpg', '.jpeg', '.png'] },
    maxFiles: 10,
    onDrop: (files) => setProductImages(prev => [...prev, ...files]),
  });

  const removeModelPhoto = (index: number) => {
    setModelPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const removeProductImage = (index: number) => {
    setProductImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    setIsGenerating(true);

    try {
      // 1. Create project
      const projectRes = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'New Video Project' }),
      });

      const project = await projectRes.json();
      setProjectId(project.id);
      setUploadProgress(10);

      // 2. Upload model photos
      let progress = 0;
      const totalUploads = modelPhotos.length + productImages.length;

      for (const file of modelPhotos) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', 'model');

        await fetch(`/api/projects/${project.id}/upload`, {
          method: 'POST',
          body: formData,
        });

        progress++;
        setUploadProgress(10 + (progress / totalUploads) * 40);
      }

      // 3. Upload product images
      for (const file of productImages) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', 'product');

        await fetch(`/api/projects/${project.id}/upload`, {
          method: 'POST',
          body: formData,
        });

        progress++;
        setUploadProgress(10 + (progress / totalUploads) * 40);
      }

      setUploadProgress(60);

      // 4. Update configuration
      await fetch(`/api/projects/${project.id}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_description: productDescription,
          ai_personality: aiPersonality,
        }),
      });

      setUploadProgress(75);

      // 5. Trigger generation
      await fetch(`/api/projects/${project.id}/generate`, {
        method: 'POST',
      });

      setUploadProgress(100);

      toast({
        title: 'Video generation started!',
        description: 'Your video is being generated. This may take 5-10 minutes.',
      });

      router.push(`/projects/${project.id}`);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Failed to generate video. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">Create AI Video Host</h1>
        <p className="text-gray-600">
          Upload photos, describe your product, and let AI create your video
        </p>
      </div>

      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4">Model Photos (Optional)</h2>
        <p className="text-sm text-gray-600 mb-4">
          Upload 5-10 photos of the person who will be the AI host. Skip this
          if you want a completely AI-generated host.
        </p>

        <div
          {...modelDropzone.getRootProps()}
          className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition"
        >
          <input {...modelDropzone.getInputProps()} />
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
          <p className="text-gray-600">
            Drag & drop model photos here, or click to select
          </p>
        </div>

        {modelPhotos.length > 0 && (
          <div className="mt-4 grid grid-cols-5 gap-4">
            {modelPhotos.map((file, idx) => (
              <div key={idx} className="relative group">
                <img
                  src={URL.createObjectURL(file)}
                  alt=""
                  className="rounded-lg object-cover aspect-square"
                />
                <button
                  onClick={() => removeModelPhoto(idx)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4">Product Images</h2>
        <p className="text-sm text-gray-600 mb-4">
          Upload images of your product that will be shown in the video
        </p>

        <div
          {...productDropzone.getRootProps()}
          className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition"
        >
          <input {...productDropzone.getInputProps()} />
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
          <p className="text-gray-600">
            Drag & drop product images here, or click to select
          </p>
        </div>

        {productImages.length > 0 && (
          <div className="mt-4 grid grid-cols-5 gap-4">
            {productImages.map((file, idx) => (
              <div key={idx} className="relative group">
                <img
                  src={URL.createObjectURL(file)}
                  alt=""
                  className="rounded-lg object-cover aspect-square"
                />
                <button
                  onClick={() => removeProductImage(idx)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4">Product Description</h2>
        <Textarea
          value={productDescription}
          onChange={(e) => setProductDescription(e.target.value)}
          placeholder="Describe your product, key features, benefits, target audience..."
          rows={6}
          className="mb-4"
        />

        <h2 className="text-2xl font-bold mb-4">AI Host Personality</h2>
        <Textarea
          value={aiPersonality}
          onChange={(e) => setAiPersonality(e.target.value)}
          placeholder="e.g., Enthusiastic tech reviewer, Professional corporate presenter, Friendly lifestyle influencer..."
          rows={3}
        />
      </Card>

      {isGenerating && (
        <Card className="p-6">
          <Progress value={uploadProgress} className="mb-2" />
          <p className="text-sm text-center text-gray-600">
            {uploadProgress < 50
              ? 'Uploading files...'
              : uploadProgress < 75
              ? 'Configuring project...'
              : 'Starting generation...'}
          </p>
        </Card>
      )}

      <Button
        onClick={handleSubmit}
        disabled={
          productImages.length === 0 ||
          !productDescription ||
          !aiPersonality ||
          isGenerating
        }
        size="lg"
        className="w-full"
      >
        {isGenerating ? 'Generating...' : 'Generate Video'}
      </Button>
    </div>
  );
}
