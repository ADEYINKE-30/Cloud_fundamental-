# Complete Azure Deployment Guide for MERN Stack

This guide provides detailed step-by-step instructions for deploying your MERN application to Microsoft Azure.

## Prerequisites Checklist

Before you begin, ensure you have:

- [ ] Microsoft Azure account (free tier available)
- [ ] MongoDB Atlas account (free tier available)
- [ ] Git installed locally
- [ ] Node.js v18+ installed
- [ ] pnpm package manager installed
- [ ] Application tested locally

## Part 1: MongoDB Atlas Setup

### Step 1: Create MongoDB Cluster

1. Visit https://www.mongodb.com/cloud/atlas/register
2. Sign up for a free account
3. Create a new project:
   - Click "New Project"
   - Name it (e.g., "MERN-Azure-App")
   - Click "Create Project"

### Step 2: Build Database Cluster

1. Click "Build a Database"
2. Choose "FREE" tier (M0)
3. Select cloud provider: **Azure** (recommended for same-provider deployment)
4. Choose region closest to your Azure region
5. Click "Create Cluster" (takes 3-5 minutes)

### Step 3: Configure Database Access

1. Navigate to "Database Access" (left sidebar)
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create username and strong password (save these!)
5. Set "Built-in Role" to "Read and write to any database"
6. Click "Add User"

### Step 4: Configure Network Access

1. Navigate to "Network Access" (left sidebar)
2. Click "Add IP Address"
3. For development/testing: Click "Allow Access from Anywhere" (0.0.0.0/0)
4. For production: Add specific Azure IPs later
5. Click "Confirm"

### Step 5: Get Connection String

1. Go back to "Database" section
2. Click "Connect" on your cluster
3. Select "Connect your application"
4. Choose "Node.js" and version 4.1 or later
5. Copy the connection string
6. Replace `<password>` with your actual password
7. Replace `myFirstDatabase` with your database name (e.g., `mern-app`)

Example connection string:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/mern-app?retryWrites=true&w=majority
```

## Part 2: Local Testing

### Step 1: Configure Environment

1. Copy `.env.example` to `.env`:
```bash
copy .env.example .env
```

2. Edit `.env` and add your MongoDB connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/mern-app?retryWrites=true&w=majority
PORT=5000
NODE_ENV=development
```

### Step 2: Install and Test

1. Install all dependencies:
```bash
pnpm install
cd client
pnpm install
cd ..
```

2. Test the application locally:
```bash
pnpm run dev
```

3. Open http://localhost:3000
4. Verify:
   - Server status shows "OK"
   - Database shows "Connected"
   - You can create/read/update/delete users
   - You can create/read/update/delete data items

### Step 3: Build for Production

```bash
pnpm run build
```

Verify the build completes without errors.

## Part 3: Azure Web App Setup

### Step 1: Create Web App Service

1. Log in to Azure Portal: https://portal.azure.com
2. Click "Create a resource" (top left)
3. Search for "Web App" and select it
4. Click "Create"

### Step 2: Configure Web App Basics

Fill in the following:

**Project Details:**
- Subscription: Your subscription
- Resource Group: Create new (e.g., "mern-app-rg")

**Instance Details:**
- Name: Choose unique name (e.g., "my-mern-app-demo")
  - This becomes: https://my-mern-app-demo.azurewebsites.net
- Publish: **Code**
- Runtime stack: **Node 18 LTS**
- Operating System: **Windows** (recommended for this config)
- Region: Choose closest to you and MongoDB region

**Pricing:**
- Windows Plan: Create new (e.g., "mern-app-plan")
- Pricing plan: **Free F1** or **Basic B1** (recommended)

3. Click "Review + create"
4. Review settings and click "Create"
5. Wait for deployment (1-2 minutes)
6. Click "Go to resource"

### Step 3: Configure Application Settings

1. In your Web App, navigate to "Configuration" (left sidebar under Settings)
2. Click "New application setting" for each:

**Add these settings:**

| Name | Value |
|------|-------|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `NODE_ENV` | production |
| `WEBSITE_NODE_DEFAULT_VERSION` | 18.0.0 |
| `SCM_DO_BUILD_DURING_DEPLOYMENT` | true |

3. Click "Save" at the top
4. Click "Continue" when prompted

### Step 4: Enable HTTPS Only (Optional but Recommended)

1. Navigate to "TLS/SSL settings" (left sidebar)
2. Toggle "HTTPS Only" to **On**
3. Click "Save"

## Part 4: Deploy Application

### Option A: Deploy via Local Git

#### Step 1: Enable Local Git

1. In Azure Portal, go to your Web App
2. Navigate to "Deployment Center" (left sidebar)
3. Click "Settings" tab
4. Source: Select **Local Git**
5. Click "Save"
6. You'll see a Git Clone Uri (copy this)

#### Step 2: Get Deployment Credentials

1. Still in "Deployment Center"
2. Click "Local Git/FTPS credentials" tab
3. Note the username and password (or create user-level credentials)

#### Step 3: Deploy from Local Machine

```bash
# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial deployment to Azure"

# Add Azure remote
git remote add azure <your-git-clone-uri>

# Push to Azure
git push azure master
```

Enter credentials when prompted. Deployment takes 3-5 minutes.

### Option B: Deploy via GitHub

#### Step 1: Push to GitHub

1. Create a new repository on GitHub
2. Push your code:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

#### Step 2: Connect Azure to GitHub

1. In Azure Portal, go to "Deployment Center"
2. Source: Select **GitHub**
3. Sign in to GitHub
4. Organization: Select your account
5. Repository: Select your repo
6. Branch: main (or master)
7. Click "Save"

Azure will automatically build and deploy. Check "Logs" tab for progress.

## Part 5: Verify Deployment

### Step 1: Check Deployment Logs

1. In Azure Portal, go to "Deployment Center"
2. Click "Logs" tab
3. Verify deployment succeeded
4. Look for "Deployment successful"

### Step 2: Monitor Application Logs

1. Navigate to "Log stream" (left sidebar under Monitoring)
2. Wait for logs to connect
3. You should see:
   - "Server is running on port..."
   - "MongoDB connected successfully"

### Step 3: Test the Application

1. Navigate to your app URL: https://your-app-name.azurewebsites.net
2. Verify:
   - [ ] Page loads successfully
   - [ ] Health status shows Server: OK
   - [ ] Health status shows Database: Connected
   - [ ] Navigation works (Home, Users, Data)
   - [ ] Can create a new user
   - [ ] Can view user list
   - [ ] Can delete user
   - [ ] Can create data item
   - [ ] Can view data list
   - [ ] Can delete data item

## Part 6: Troubleshooting

### Issue: Application not loading

**Check:**
1. Azure Portal → Log stream
2. Look for errors in deployment logs
3. Verify all files were deployed

**Solutions:**
- Restart the app: Overview → Restart
- Check Configuration settings are correct
- Verify deploy.cmd ran successfully

### Issue: Database connection failed

**Check:**
1. MongoDB Atlas IP whitelist includes 0.0.0.0/0
2. Connection string is correct in Configuration
3. MongoDB user has correct permissions

**Solutions:**
- Test connection string locally first
- Verify password doesn't contain special characters needing URL encoding
- Check MongoDB Atlas cluster is running

### Issue: 500 Internal Server Error

**Check:**
1. Log stream for detailed error messages
2. Environment variables are set correctly
3. MongoDB URI is accessible

**Solutions:**
- Enable detailed error messages temporarily
- Check server/index.js error handling
- Verify all npm packages installed

### Issue: Routes return 404

**Check:**
1. web.config is present and correct
2. Client build folder exists
3. Express static file serving is configured

**Solutions:**
- Rebuild client: pnpm run build
- Verify web.config rewrite rules
- Check deployment logs for build errors

## Part 7: Post-Deployment

### Set Up Custom Domain (Optional)

1. Navigate to "Custom domains" in Azure Portal
2. Click "Add custom domain"
3. Follow DNS configuration steps
4. Bind SSL certificate (Azure provides free SSL)

### Enable Application Insights (Recommended)

1. Navigate to "Application Insights"
2. Click "Turn on Application Insights"
3. Create new resource
4. Monitor performance, errors, and usage

### Set Up Continuous Deployment

With GitHub integration:
- Push to main branch automatically deploys
- Check Deployment Center → Logs for status

### Scale Application

1. Navigate to "Scale up (App Service plan)"
2. Choose tier based on needs:
   - Free F1: Development/testing
   - Basic B1: Small production apps
   - Standard S1: Production with SSL
   - Premium: High traffic

## Security Checklist

- [ ] HTTPS Only enabled
- [ ] MongoDB IP whitelist configured for production
- [ ] Strong database passwords
- [ ] Application settings (not in code) for secrets
- [ ] CORS configured appropriately
- [ ] Helmet middleware enabled (already in code)
- [ ] Regular dependency updates

## Maintenance Tasks

**Weekly:**
- Check Application Insights for errors
- Review Log stream for issues

**Monthly:**
- Update npm dependencies
- Review and rotate MongoDB passwords
- Check Azure billing

**As Needed:**
- Scale up/down based on traffic
- Update Node.js version
- Backup MongoDB data

## Additional Resources

- Azure Web App Docs: https://docs.microsoft.com/en-us/azure/app-service/
- MongoDB Atlas Docs: https://docs.atlas.mongodb.com/
- Node.js on Azure: https://docs.microsoft.com/en-us/azure/app-service/quickstart-nodejs

## Cost Estimates

**Free Tier (Development):**
- Azure Web App: Free F1 (60 min/day limit)
- MongoDB Atlas: Free M0 (512 MB storage)
- Total: $0/month

**Production (Basic):**
- Azure Web App: Basic B1 (~$13/month)
- MongoDB Atlas: Free M0 or M2 (~$9/month)
- Total: ~$13-22/month

## Support

If you encounter issues:
1. Check Log stream in Azure Portal
2. Review MongoDB Atlas metrics
3. Consult this guide's troubleshooting section
4. Check Azure documentation
5. Review application logs for specific errors

---

**Congratulations!** Your MERN stack application is now live on Microsoft Azure! 🎉
