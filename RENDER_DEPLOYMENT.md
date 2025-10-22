# Render Deployment Guide

## 🚀 Render Configuration

### Build Command
```bash
npm install && npm run build
```

### Start Command
```bash
npm start
```

### Environment Variables

Add these environment variables in your Render dashboard:

1. **DATABASE_URL** (Required)
   ```
   postgresql://discord_74x1_user:SFwc5eYFfmIothpZCXOfFMjcdPkSZU1O@dpg-d3scu4c9c44c73cn6i6g-a.singapore-postgres.render.com/discord_74x1
   ```

2. **SESSION_SECRET** (Required)
   ```
   Generate a random secure string (e.g., use: openssl rand -base64 32)
   Example: kJ8vN2mQ9xR4tP6wY1zC5dF7gH3jL8nM0pS2vX4bA6c=
   ```

3. **NODE_ENV** (Required)
   ```
   production
   ```

4. **PGSSLMODE** (Required for database SSL)
   ```
   require
   ```

5. **PORT** (Optional - Render sets this automatically)
   ```
   Leave empty - Render will set this
   ```

---

## 📋 Step-by-Step Deployment

### 1. Create a New Web Service on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your Git repository (GitHub/GitLab)

### 2. Configure Your Service

**Basic Settings:**
- **Name:** Your app name (e.g., `discord-shop`)
- **Region:** Choose closest to your database (Singapore recommended)
- **Branch:** `main` or your deployment branch
- **Runtime:** `Node`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`

### 3. Add Environment Variables

Go to the **Environment** tab and add all the variables listed above.

### 4. Deploy

Click **"Create Web Service"** - Render will:
1. Install dependencies
2. Build your frontend (Vite)
3. Build your backend (esbuild)
4. Start your production server

---

## ✅ Post-Deployment

### Database Setup
Your database is already configured with all tables:
- ✓ admins
- ✓ products
- ✓ productCodes
- ✓ orders
- ✓ orderItems
- ✓ feedback
- ✓ paymentSettings

### Health Check
Once deployed, Render will provide you with a URL like:
```
https://your-app-name.onrender.com
```

Visit this URL to verify your application is running.

---

## 🔧 Optional Configurations

### Auto-Deploy
Enable auto-deploy in Render settings to automatically deploy when you push to your main branch.

### Custom Domain
1. Go to Settings → Custom Domain
2. Add your domain
3. Update DNS records as instructed

### Database Backups
Your Render PostgreSQL database should have automatic backups enabled. Verify in your database dashboard.

---

## 🐛 Troubleshooting

### Build Fails
- Check if all dependencies are in `package.json` (not devDependencies that are needed for build)
- Ensure Node version compatibility

### Database Connection Fails
- Verify DATABASE_URL is correct
- Ensure PGSSLMODE=require is set
- Check if database allows connections from Render's IP ranges

### Session Issues
- Make sure SESSION_SECRET is set and is a strong random string
- Verify NODE_ENV is set to "production"

---

## 📝 Notes

- The application serves both API and frontend on the same port (from PORT env variable)
- Static files are served from the `/dist` folder in production
- Sessions are stored in memory (use Redis for production scaling if needed)
- Database uses SSL/TLS encryption for secure connections
