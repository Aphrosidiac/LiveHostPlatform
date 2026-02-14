# AI Video Host Platform

A production-ready web application that allows users to create AI-powered video hosts for product demonstrations using cutting-edge AI models including Kling AI 1.6 for video generation, Claude Sonnet 4.5 for script generation, and Replicate/Banana.dev for image generation.

## Features

- 🎥 **AI Video Generation**: Create professional product demo videos with AI hosts
- 🖼️ **Image-to-Video**: Transform photos into animated AI hosts
- 📝 **AI Script Generation**: Automatically generate engaging product presentation scripts
- 🎨 **Background Generation**: AI-generated professional backgrounds
- 💾 **Project Management**: Save and track multiple video projects
- 🔐 **Authentication**: Secure user authentication with Supabase
- 📊 **Real-time Progress**: Track video generation progress in real-time

## Tech Stack

### Core Technologies
- **Framework**: Next.js 15+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage

### AI Services
- **Video Generation**: Kling AI 1.6
- **Image Generation**: Replicate (FLUX) / Banana.dev
- **Script Generation**: Anthropic Claude Sonnet 4.5
- **Workflow Orchestration**: Inngest

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- API keys for:
  - Anthropic Claude
  - Kling AI
  - Replicate or Banana.dev (optional)
  - Inngest

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd LiveHostPlatform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.example` to `.env.local` and fill in your API keys:
   ```bash
   cp .env.example .env.local
   ```

   Required variables:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

   # Anthropic Claude
   ANTHROPIC_API_KEY=your_anthropic_key

   # Kling AI
   KLING_API_KEY=your_kling_key
   KLING_API_URL=https://api.klingai.com/v1

   # Replicate (for image generation)
   REPLICATE_API_KEY=your_replicate_key

   # Inngest
   INNGEST_EVENT_KEY=your_inngest_key
   INNGEST_SIGNING_KEY=your_signing_key

   # App Config
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Set up Supabase**

   a. Create a new Supabase project at [supabase.com](https://supabase.com)

   b. Run the database schema:
   - Go to the SQL Editor in your Supabase dashboard
   - Copy the contents of `database/schema.sql`
   - Execute the SQL script

   c. Create Storage Buckets:
   - Go to Storage in your Supabase dashboard
   - Create the following buckets:
     - `model-photos` (public)
     - `product-assets` (public)
     - `generated-content` (public)
     - `final-videos` (public)

5. **Set up Inngest**

   a. Create an account at [inngest.com](https://inngest.com)

   b. Create a new app and get your event key and signing key

   c. In development, you can use the Inngest Dev Server:
   ```bash
   npx inngest-cli@latest dev
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
LiveHostPlatform/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── inngest/              # Inngest workflow endpoint
│   │   └── projects/             # Project CRUD operations
│   ├── auth/                     # Authentication pages
│   ├── create/                   # Create video page
│   ├── projects/                 # Projects list and detail
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/                   # React components
│   ├── ui/                       # shadcn/ui components
│   └── create-project-form.tsx   # Main form component
├── lib/                          # Utility libraries
│   ├── inngest/                  # Inngest client and functions
│   ├── supabase/                 # Supabase clients
│   ├── kling-client.ts           # Kling AI integration
│   ├── image-generator.ts        # Image generation
│   ├── script-generator.ts       # Script generation
│   └── utils.ts                  # Utility functions
├── database/                     # Database schemas
│   └── schema.sql                # Supabase schema
├── hooks/                        # Custom React hooks
└── public/                       # Static assets
```

## Usage Guide

### Creating Your First Video

1. **Sign Up/Login**
   - Navigate to `/auth/login`
   - Create an account or sign in

2. **Create New Project**
   - Click "Create Video" from the homepage or projects page
   - Upload model photos (optional - for personalized AI host)
   - Upload product images (required)
   - Describe your product in detail
   - Define the AI host personality
   - Click "Generate Video"

3. **Track Progress**
   - You'll be redirected to the project status page
   - Monitor real-time progress of video generation
   - View the generated script
   - Wait 5-10 minutes for video completion

4. **Download & Share**
   - Once complete, preview your video
   - Download the final video
   - Share with your audience

## Video Generation Workflow

The platform uses a sophisticated multi-step workflow:

1. **Script Generation** (Claude Sonnet 4.5)
   - Analyzes product images with vision capabilities
   - Generates natural, engaging presentation script
   - Matches specified personality tone

2. **Background Generation** (Optional)
   - Creates professional product showcase backgrounds
   - Uses FLUX or Stable Diffusion models

3. **Video Generation** (Kling AI 1.6)
   - Converts images to video with realistic motion
   - Generates AI host presenting the product
   - Produces high-quality, professional output

4. **Final Assembly**
   - Combines all elements
   - Stores in Supabase Storage
   - Makes available for download

## API Endpoints

### Projects
- `POST /api/projects` - Create new project
- `GET /api/projects` - List user's projects
- `GET /api/projects/:id` - Get project details

### Project Operations
- `POST /api/projects/:id/upload` - Upload files
- `PUT /api/projects/:id/config` - Update configuration
- `POST /api/projects/:id/generate` - Start video generation

### Workflows
- `POST /api/inngest` - Inngest webhook endpoint

## Database Schema

Key tables:
- `profiles` - User profiles
- `projects` - Video projects
- `model_photos` - Uploaded model images
- `product_assets` - Product images/videos
- `project_configs` - Project configuration
- `generation_jobs` - Background job tracking
- `project_outputs` - Final video outputs

See `database/schema.sql` for complete schema.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project to Vercel
3. Add all environment variables
4. Deploy

### Environment Variables in Production

Make sure to set all required environment variables in your hosting platform:
- All Supabase keys
- All AI service API keys
- Inngest keys
- Set `NEXT_PUBLIC_APP_URL` to your production domain

### Inngest Cloud

For production, deploy Inngest functions to Inngest Cloud:
1. Sign up at inngest.com
2. Connect your repository
3. Deploy functions automatically on push

## Cost Estimation

Approximate costs per video generation:
- Kling AI video generation: $2-5
- Image generation: $0.05-0.20
- Claude API (script): $0.02-0.10
- Storage & bandwidth: $0.05-0.15
- **Total: ~$2.15-5.45 per video**

## Troubleshooting

### Common Issues

1. **Video generation fails**
   - Check API key validity
   - Verify Kling AI account has credits
   - Check Inngest logs for errors

2. **File upload errors**
   - Verify Supabase storage buckets are created
   - Check bucket permissions are set to public
   - Ensure file size is within limits

3. **Authentication issues**
   - Confirm Supabase URL and keys are correct
   - Check email confirmation for sign-ups
   - Verify callback URL is configured

## Development

### Run in development mode
```bash
npm run dev
```

### Run Inngest dev server
```bash
npx inngest-cli@latest dev
```

### Build for production
```bash
npm run build
```

### Run production build locally
```bash
npm start
```

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Open an issue on GitHub
- Check the documentation
- Contact support

## Acknowledgments

- Kling AI for video generation
- Anthropic for Claude AI
- Replicate for image generation models
- Supabase for backend infrastructure
- Inngest for workflow orchestration
- Vercel for hosting platform

---

Built with ❤️ using Next.js and cutting-edge AI technologies
