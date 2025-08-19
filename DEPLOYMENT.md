# Deployment Configuration for UniBridge

## Vercel Deployment (Recommended)

### 1. Install Vercel CLI
```bash
npm i -g vercel
```

### 2. Deploy to Vercel
```bash
vercel --prod
```

### 3. Environment Variables in Vercel
Add these in your Vercel dashboard under Settings > Environment Variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` 
- `VITE_SUPABASE_SERVICE_ROLE_KEY`
- `VITE_ZOOM_CLIENT_ID`
- `VITE_ZOOM_CLIENT_SECRET`
- `VITE_ZOOM_REDIRECT_URI`

## Netlify Deployment

### 1. Build the project
```bash
npm run build
```

### 2. Deploy to Netlify
- Drag and drop the `dist` folder to Netlify
- Or connect your Git repository

### 3. Environment Variables in Netlify
Add in Site Settings > Environment Variables

## Manual Build & Deployment

### 1. Build for production
```bash
npm run build
```

### 2. Preview the build
```bash
npm run preview
```

### 3. Deploy the `dist` folder
Upload the contents of the `dist` folder to your web server.

## Docker Deployment

### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=0 /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Build and run
```bash
docker build -t unibridge .
docker run -p 80:80 unibridge
```

## Environment Variables for Production

Make sure to set these environment variables in your production environment:

```env
VITE_SUPABASE_URL=https://dfgcsjnpvpjdvkgseqln.supabase.co
VITE_SUPABASE_ANON_KEY=your_production_anon_key
VITE_SUPABASE_SERVICE_ROLE_KEY=your_production_service_role_key
VITE_ZOOM_CLIENT_ID=your_zoom_client_id
VITE_ZOOM_CLIENT_SECRET=your_zoom_client_secret
VITE_ZOOM_REDIRECT_URI=https://yourdomain.com/api/auth/callback/zoom
```

## Post-Deployment Checklist

- [ ] Verify all environment variables are set
- [ ] Test user authentication
- [ ] Check database connections
- [ ] Verify real-time features work
- [ ] Test file uploads (if implemented)
- [ ] Check responsive design on mobile
- [ ] Verify Zoom integration (if configured)
- [ ] Test all user roles (student, lecturer, admin)
- [ ] Check error pages and 404 handling
- [ ] Verify SSL certificate is working
