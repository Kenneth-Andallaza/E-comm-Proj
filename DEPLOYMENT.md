# Deployment Guide

This project is a monorepo with two deployable apps:

- `server`: Express API
- `client`: Vite React frontend

Recommended hosting:

- Database: MongoDB Atlas
- API: Render Web Service
- Frontend: Vercel

## 1. Create MongoDB Atlas Database

1. Create a MongoDB Atlas cluster.
2. Create a database user with a password.
3. Allow network access for your deployment provider. For a portfolio demo, `0.0.0.0/0` is the simplest option.
4. Copy the Node.js connection string.

Use a database name in the URI, for example:

```txt
mongodb+srv://USER:PASSWORD@cluster.example.mongodb.net/ecomm-proj?retryWrites=true&w=majority
```

## 2. Deploy Backend on Render

Create a new Render Web Service from your GitHub repository.

Settings:

```txt
Root Directory: server
Build Command: npm install
Start Command: npm start
```

Environment variables:

```env
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster.example.mongodb.net/ecomm-proj?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=https://your-frontend-domain.vercel.app
AUTO_SEED=true
USE_MEMORY_MONGO=false
```

Do not set `PORT` on Render unless you have a specific reason. Render provides the runtime port automatically, and the server already reads `process.env.PORT`.

After deployment, test:

```txt
https://your-render-service.onrender.com/api/health
```

## 3. Deploy Frontend on Vercel

Create a new Vercel project from the same GitHub repository.

Settings:

```txt
Root Directory: client
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
```

Environment variables:

```env
VITE_API_URL=https://your-render-service.onrender.com/api
```

Deploy the frontend, then copy its Vercel URL.

## 4. Update Backend CORS

Return to the Render backend environment variables and update:

```env
CLIENT_URL=https://your-frontend-domain.vercel.app
```

Redeploy the backend after changing this value.

For multiple allowed frontend URLs, separate them with commas:

```env
CLIENT_URL=http://localhost:5173,https://your-frontend-domain.vercel.app
```

## 5. Portfolio Links

Add these to your portfolio project card:

- Live app: your Vercel frontend URL
- API health check: your Render `/api/health` URL
- Source code: your GitHub repository URL
- Demo credentials from `README.md`
