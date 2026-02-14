# Deployment Guide - AI Video Host Platform

This guide covers deploying the AI Video Host Platform to production.

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Supabase Setup](#supabase-setup)
3. [Vercel Deployment](#vercel-deployment)
4. [Inngest Cloud Setup](#inngest-cloud-setup)
5. [Post-Deployment](#post-deployment)
6. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Pre-Deployment Checklist

Before deploying, ensure you have:

- [ ] Supabase production project created
- [ ] All API keys obtained:
  - [ ] Anthropic Claude API key
  - [ ] Kling AI API key
  - [ ] Replicate API key (or Banana.dev)
  - [ ] Inngest production keys
- [ ] Domain name (optional but recommended)
- [ ] GitHub repository with your code
- [ ] Vercel account created

---

## Supabase Setup

### 1. Create Production Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose a strong database password
4. Select a region close to your users
5. Wait for project initialization (~2 minutes)

### 2. Run Database Schema

1. Navigate to **SQL Editor** in Supabase dashboard
2. Click **New Query**
3. Copy the entire contents of `database/schema.sql`
4. Paste and click **Run**
5. Verify all tables are created (check **Table Editor**)

### 3. Create Storage Buckets

Navigate to **Storage** in Supabase dashboard and create these buckets:

1. **model-photos**
   - Make public
   - Set max file size: 10MB
   - Allowed MIME types: image/jpeg, image/png

2. **product-assets**
   - Make public
   - Set max file size: 10MB
   - Allowed MIME types: image/jpeg, image/png

3. **generated-content**
   - Make public
   - Set max file size: 50MB
   - Allowed MIME types: image/jpeg, image/png

4. **final-videos**
   - Make public
   - Set max file size: 100MB
   - Allowed MIME types: video/mp4

### 4. Configure Storage Policies

For each bucket, add these RLS policies:

```sql
-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'bucket-name');

-- Allow public read access
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'bucket-name');
```

### 5. Get API Keys

1. Go to **Settings** → **API**
2. Copy:
   - Project URL
   - anon/public key
   - service_role key (keep this secret!)

---

## Vercel Deployment

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: AI Video Host Platform"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **Add New** → **Project**
3. Import your GitHub repository
4. Configure project:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `npm run build`
   - Output Directory: .next

### 3. Add Environment Variables

In Vercel project settings → **Environment Variables**, add:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Anthropic
ANTHROPIC_API_KEY=sk-ant-...

# Kling AI
KLING_API_KEY=your_kling_key
KLING_API_URL=https://api.klingai.com/v1

# Replicate
REPLICATE_API_KEY=r8_...

# Inngest
INNGEST_EVENT_KEY=your_event_key
INNGEST_SIGNING_KEY=signkey-prod-...

# App URL (set to your Vercel domain)
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### 4. Deploy

Click **Deploy** and wait for build to complete (~2-3 minutes).

### 5. Configure Custom Domain (Optional)

1. Go to **Settings** → **Domains**
2. Add your custom domain
3. Configure DNS records as instructed
4. Update `NEXT_PUBLIC_APP_URL` environment variable

---

## Inngest Cloud Setup

### 1. Create Inngest Account

1. Go to [inngest.com](https://inngest.com)
2. Sign up and create a new app
3. Name it "AI Video Host"

### 2. Get Production Keys

1. Go to **Settings** → **Keys**
2. Copy:
   - Event Key
   - Signing Key
3. Add these to Vercel environment variables (already done above)

### 3. Register Inngest Endpoint

1. In Inngest dashboard, go to **Apps** → **Your App**
2. Click **Register Endpoint**
3. Enter: `https://your-app.vercel.app/api/inngest`
4. Click **Register**

### 4. Verify Functions

1. Trigger a test event or create a test project
2. Check **Functions** tab in Inngest dashboard
3. Verify functions appear and can be triggered

---

## Post-Deployment

### 1. Test Complete Flow

1. Visit your deployed app
2. Sign up for a new account
3. Create a test project with small images
4. Generate a video
5. Verify:
   - File uploads work
   - Script generation completes
   - Video generation starts
   - Status updates in real-time
   - Final video is downloadable

### 2. Configure Authentication

#### Email Templates

In Supabase Dashboard → **Authentication** → **Email Templates**:

1. **Confirm Signup**
   - Customize the email template
   - Set redirect URL to: `https://your-app.vercel.app/auth/callback`

2. **Reset Password**
   - Customize template
   - Set redirect URL to: `https://your-app.vercel.app/auth/reset-password`

#### Auth Settings

1. Go to **Authentication** → **Settings**
2. Site URL: `https://your-app.vercel.app`
3. Redirect URLs (add):
   - `https://your-app.vercel.app/auth/callback`
   - `https://your-app.vercel.app/**`

### 3. Set Up Monitoring

#### Vercel Analytics

1. In Vercel dashboard, go to **Analytics**
2. Enable Web Analytics
3. Monitor page views and performance

#### Supabase Monitoring

1. In Supabase, go to **Reports**
2. Monitor:
   - Database performance
   - API requests
   - Storage usage

#### Inngest Monitoring

1. In Inngest dashboard, monitor:
   - Function runs
   - Success/failure rates
   - Execution times

---

## Monitoring & Maintenance

### Regular Checks

#### Daily
- Check Inngest function success rates
- Monitor error logs in Vercel

#### Weekly
- Review Supabase database size
- Check storage usage
- Review API costs

#### Monthly
- Analyze user growth
- Review and optimize database queries
- Update dependencies

### Cost Monitoring

Track costs for:

1. **Supabase**
   - Database size: Free tier = 500MB
   - Storage: $0.021/GB/month
   - Bandwidth: $0.09/GB

2. **Kling AI**
   - ~$2-5 per video
   - Monitor credit usage

3. **Anthropic Claude**
   - ~$0.02-0.10 per script
   - Set usage limits in Anthropic console

4. **Replicate**
   - ~$0.05-0.20 per image generation
   - Monitor monthly spending

5. **Vercel**
   - Free tier for small projects
   - Pro: $20/month per user

6. **Inngest**
   - Free tier: 50,000 function runs/month
   - Beyond: usage-based pricing

### Backup Strategy

1. **Database Backups**
   - Supabase automatically backs up daily
   - Enable point-in-time recovery in Supabase dashboard
   - Export critical data monthly

2. **Storage Backups**
   - Videos and images are in Supabase Storage
   - Consider periodic exports to S3/R2 for long-term storage

### Scaling Considerations

#### When to Scale

Monitor these metrics:
- Database CPU > 70% consistently
- Function execution time > 30 seconds
- Storage > 80% of quota
- Bandwidth costs increasing rapidly

#### Scaling Options

1. **Database**
   - Upgrade Supabase plan
   - Add read replicas
   - Implement caching layer

2. **Video Generation**
   - Implement queue prioritization
   - Add rate limiting per user
   - Offer tiered pricing

3. **Storage**
   - Move old videos to cheaper storage (S3 Glacier)
   - Implement video compression
   - Add retention policies

### Troubleshooting

#### Common Production Issues

1. **Function Timeouts**
   - Increase Inngest function timeout
   - Add retry logic
   - Break into smaller steps

2. **Database Locks**
   - Optimize slow queries
   - Add appropriate indexes
   - Review and update RLS policies

3. **Storage Full**
   - Implement cleanup jobs
   - Add storage quotas per user
   - Compress images before upload

4. **High API Costs**
   - Add rate limiting
   - Implement caching
   - Offer credit-based system

---

## Security Best Practices

### Environment Variables
- Never commit `.env` files
- Rotate service role keys quarterly
- Use different keys for staging/production

### Database Security
- Keep RLS policies strict
- Regular security audits
- Monitor for suspicious activity

### API Security
- Implement rate limiting
- Validate all inputs
- Sanitize file uploads
- Add CORS restrictions

### User Data
- Comply with GDPR/privacy laws
- Implement data deletion
- Secure file access

---

## Rollback Procedure

If deployment fails or critical bug is found:

1. **Vercel Rollback**
   ```bash
   # In Vercel dashboard:
   # Deployments → Select previous deployment → Promote to Production
   ```

2. **Database Rollback**
   ```bash
   # In Supabase dashboard:
   # Database → Backups → Restore from timestamp
   ```

3. **Code Rollback**
   ```bash
   git revert <commit-hash>
   git push
   ```

---

## Support & Resources

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Inngest Docs**: https://www.inngest.com/docs
- **Next.js Docs**: https://nextjs.org/docs

---

## Deployment Checklist

Use this checklist for each deployment:

- [ ] Run tests locally
- [ ] Update environment variables if needed
- [ ] Run database migrations
- [ ] Deploy to staging first (if available)
- [ ] Test complete user flow
- [ ] Monitor error rates for 24 hours
- [ ] Verify Inngest functions working
- [ ] Check API cost impacts
- [ ] Update documentation if features changed
- [ ] Notify users of changes (if applicable)

---

**Deployment completed successfully? 🎉**

Your AI Video Host Platform should now be live and ready to generate amazing product videos!
