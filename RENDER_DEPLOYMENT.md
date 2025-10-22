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

#### Database & Core Settings

1. **DATABASE_URL** (Required)
   ```
   postgresql://discord_74x1_user:SFwc5eYFfmIothpZCXOfFMjcdPkSZU1O@dpg-d3scu4c9c44c73cn6i6g-a.singapore-postgres.render.com/discord_74x1
   ```

2. **PGSSLMODE** (Required)
   ```
   require
   ```

3. **SESSION_SECRET** (Required)
   ```
   Generate using: openssl rand -base64 32
   Example: kJ8vN2mQ9xR4tP6wY1zC5dF7gH3jL8nM0pS2vX4bA6c=
   ```

4. **NODE_ENV** (Required)
   ```
   production
   ```

#### SMTP Email Configuration (Required for order emails)

5. **SMTP_HOST** (Required)
   ```
   smtp.gmail.com
   (or your email provider's SMTP server)
   ```

6. **SMTP_PORT** (Required)
   ```
   587
   ```

7. **SMTP_USER** (Required)
   ```
   your-email@gmail.com
   ```

8. **SMTP_PASSWORD** (Required)
   ```
   Your email app password
   Gmail: Create at https://myaccount.google.com/apppasswords
   NOT your regular Gmail password!
   ```

9. **SMTP_FROM_EMAIL** (Optional)
   ```
   noreply@yourstore.com
   (defaults to SMTP_USER if not set)
   ```

10. **SMTP_FROM_NAME** (Optional)
    ```
    Discord Store
    (display name in emails)
    ```

#### Auto-configured by Render

11. **PORT** (Auto-set by Render)
    ```
    Leave empty - Render automatically sets this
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

### Email Sending Fails
- Verify SMTP_USER and SMTP_PASSWORD are correct
- For Gmail: Must use App Password (not regular password) - requires 2FA enabled
- Check SMTP_HOST and SMTP_PORT match your email provider
- Test email credentials separately before deploying
- Check Render logs for specific email error messages

---

## 📝 Notes

- The application serves both API and frontend on the same port (from PORT env variable)
- Static files are served from the `/dist` folder in production
- Sessions are stored in memory (use Redis for production scaling if needed)
- Database uses SSL/TLS encryption for secure connections
