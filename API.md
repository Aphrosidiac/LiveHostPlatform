# API Reference - AI Video Host Platform

Complete API documentation for the AI Video Host Platform.

## Base URL

```
Production: https://your-app.vercel.app
Development: http://localhost:3000
```

## Authentication

All API endpoints (except `/api/inngest`) require authentication via Supabase Auth.

The middleware automatically handles session management using cookies.

---

## Endpoints

### Projects

#### Create Project

Create a new video project.

**Endpoint:** `POST /api/projects`

**Authentication:** Required

**Request Body:**
```json
{
  "name": "My Product Video"
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "name": "My Product Video",
  "status": "draft",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `500 Internal Server Error` - Server error

---

#### List Projects

Get all projects for the authenticated user.

**Endpoint:** `GET /api/projects`

**Authentication:** Required

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "name": "My Product Video",
    "status": "completed",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
]
```

---

#### Get Project Details

Get detailed information about a specific project.

**Endpoint:** `GET /api/projects/:id`

**Authentication:** Required

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "name": "My Product Video",
  "status": "completed",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z",
  "project_configs": {
    "id": "uuid",
    "project_id": "uuid",
    "product_description": "Amazing product...",
    "ai_personality": "Enthusiastic tech reviewer",
    "video_duration": 60,
    "generated_script": "Welcome to this amazing..."
  },
  "model_photos": [
    {
      "id": "uuid",
      "project_id": "uuid",
      "file_path": "user/project/photo.jpg",
      "file_url": "https://supabase.co/storage/...",
      "file_size": 1024000,
      "uploaded_at": "2024-01-01T00:00:00Z"
    }
  ],
  "product_assets": [...],
  "generation_jobs": [...],
  "project_outputs": [
    {
      "id": "uuid",
      "project_id": "uuid",
      "video_url": "https://supabase.co/storage/.../video.mp4",
      "thumbnail_url": "https://...",
      "duration": 60,
      "file_size": 10240000,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `404 Not Found` - Project not found
- `500 Internal Server Error` - Server error

---

### File Upload

#### Upload File

Upload a model photo or product asset.

**Endpoint:** `POST /api/projects/:id/upload`

**Authentication:** Required

**Content-Type:** `multipart/form-data`

**Request Body:**
```
file: File (image)
type: "model" | "product"
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "project_id": "uuid",
  "file_path": "user/project/image.jpg",
  "file_url": "https://supabase.co/storage/.../image.jpg",
  "file_size": 1024000,
  "uploaded_at": "2024-01-01T00:00:00Z"
}
```

**Error Responses:**
- `400 Bad Request` - No file provided or invalid type
- `401 Unauthorized` - Not authenticated
- `500 Internal Server Error` - Upload failed

**Example:**
```javascript
const formData = new FormData();
formData.append('file', fileBlob);
formData.append('type', 'product');

const response = await fetch(`/api/projects/${projectId}/upload`, {
  method: 'POST',
  body: formData,
});
```

---

### Project Configuration

#### Update Configuration

Update project configuration settings.

**Endpoint:** `PUT /api/projects/:id/config`

**Authentication:** Required

**Request Body:**
```json
{
  "product_description": "This amazing product does...",
  "ai_personality": "Professional corporate presenter",
  "video_duration": 90,
  "voice_id": "optional_voice_id",
  "background_style": "generated"
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "project_id": "uuid",
  "product_description": "This amazing product does...",
  "ai_personality": "Professional corporate presenter",
  "video_duration": 90,
  "voice_id": "optional_voice_id",
  "background_style": "generated",
  "generated_script": null,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `404 Not Found` - Project not found
- `500 Internal Server Error` - Update failed

---

### Video Generation

#### Generate Video

Start the video generation workflow.

**Endpoint:** `POST /api/projects/:id/generate`

**Authentication:** Required

**Request Body:** None

**Response:** `200 OK`
```json
{
  "success": true,
  "projectId": "uuid"
}
```

**Error Responses:**
- `400 Bad Request` - Missing required configuration
- `401 Unauthorized` - Not authenticated
- `404 Not Found` - Project not found
- `500 Internal Server Error` - Failed to start generation

**Validation:**
Before calling this endpoint, ensure:
- Project has `product_description`
- Project has `ai_personality`
- Project has at least one product asset

---

### Inngest Webhook

#### Inngest Event Handler

Handles Inngest workflow events (internal use).

**Endpoint:** `POST /api/inngest`

**Authentication:** Inngest signing key

**Request:** Inngest event payload

**Response:** Varies by event

**Note:** This endpoint is called by Inngest service, not by client applications.

---

## Database Schema Reference

### Projects Status

Project status values:
- `draft` - Initial state, not yet generated
- `processing` - Video generation in progress
- `completed` - Video successfully generated
- `failed` - Generation failed

### Job Types

Generation job types:
- `script_gen` - Script generation
- `image_gen` - Background image generation
- `video_gen` - Video generation
- `avatar_gen` - Avatar generation (future)

### Job Status

Generation job status values:
- `pending` - Job queued
- `processing` - Job in progress
- `completed` - Job completed successfully
- `failed` - Job failed

---

## Workflow Events

### Inngest Events

#### video/generate.requested

Triggered when a user requests video generation.

**Payload:**
```json
{
  "name": "video/generate.requested",
  "data": {
    "projectId": "uuid"
  }
}
```

#### video/generate.failed

Triggered when video generation fails.

**Payload:**
```json
{
  "name": "video/generate.failed",
  "data": {
    "projectId": "uuid",
    "error": "Error message"
  }
}
```

---

## Error Handling

### Standard Error Response

```json
{
  "error": "Error message description"
}
```

### HTTP Status Codes

- `200 OK` - Request successful
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Rate Limiting

Currently, rate limiting is handled at the service level:

- **Kling AI**: ~10 videos/hour (API dependent)
- **Claude API**: 50 requests/minute
- **Replicate**: Varies by model

Implement application-level rate limiting based on your needs.

---

## Webhooks (Future)

Plan to add webhooks for:
- Video generation completed
- Video generation failed
- New project created

---

## SDK Examples

### JavaScript/TypeScript

```typescript
// Create project
const createProject = async (name: string) => {
  const response = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  return response.json();
};

// Upload file
const uploadFile = async (projectId: string, file: File, type: 'model' | 'product') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);

  const response = await fetch(`/api/projects/${projectId}/upload`, {
    method: 'POST',
    body: formData,
  });
  return response.json();
};

// Update config
const updateConfig = async (projectId: string, config: any) => {
  const response = await fetch(`/api/projects/${projectId}/config`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  });
  return response.json();
};

// Generate video
const generateVideo = async (projectId: string) => {
  const response = await fetch(`/api/projects/${projectId}/generate`, {
    method: 'POST',
  });
  return response.json();
};

// Poll for status
const pollProject = async (projectId: string) => {
  const response = await fetch(`/api/projects/${projectId}`);
  return response.json();
};
```

---

## Testing

### Example Test Flow

```bash
# 1. Create project
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Video"}'

# 2. Upload product image
curl -X POST http://localhost:3000/api/projects/{id}/upload \
  -F "file=@product.jpg" \
  -F "type=product"

# 3. Update config
curl -X PUT http://localhost:3000/api/projects/{id}/config \
  -H "Content-Type: application/json" \
  -d '{
    "product_description": "Test product",
    "ai_personality": "Friendly presenter"
  }'

# 4. Generate video
curl -X POST http://localhost:3000/api/projects/{id}/generate

# 5. Check status
curl http://localhost:3000/api/projects/{id}
```

---

## Best Practices

1. **Always check authentication** before API calls
2. **Handle errors gracefully** with try/catch
3. **Implement retry logic** for failed uploads
4. **Poll status endpoint** every 5 seconds during generation
5. **Stop polling** when status is 'completed' or 'failed'
6. **Validate file types** before upload
7. **Compress images** client-side when possible
8. **Show progress indicators** to users

---

## Changelog

### Version 1.0.0 (Current)
- Initial API release
- Basic CRUD operations for projects
- File upload support
- Video generation workflow
- Authentication via Supabase

---

For questions or support, please open an issue on GitHub.
