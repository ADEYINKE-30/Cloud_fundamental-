# MERN Stack Application - Azure Deployment

A full-stack MERN (MongoDB, Express, React, Node.js) application configured for deployment on Microsoft Azure.

## Features

- ✅ RESTful API with Express.js
- ✅ MongoDB Atlas database integration
- ✅ React frontend with React Router
- ✅ User and Data CRUD operations
- ✅ Production build configuration
- ✅ Azure Web App deployment ready
- ✅ Environment variable management
- ✅ Health check endpoint

## Project Structure

```
mern-azure-app/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Home.js
│   │   │   ├── Users.js
│   │   │   └── Data.js
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── server/                 # Express backend
│   ├── models/
│   │   ├── User.js
│   │   └── Data.js
│   ├── routes/
│   │   ├── users.js
│   │   └── data.js
│   └── index.js
├── .deployment            # Azure deployment config
├── deploy.cmd             # Azure deployment script
├── web.config             # IIS/iisnode configuration
├── .env.example           # Environment variables template
├── package.json           # Root package.json
└── README.md

```

## Local Development Setup

### Prerequisites

- Node.js (v18 or higher)
- pnpm (v8 or higher)
- MongoDB Atlas account

### Installation

1. Clone the repository
```bash
cd Cloud_fundamental
```

2. Install dependencies
```bash
# Install server dependencies
pnpm install

# Install client dependencies
cd client
pnpm install
cd ..
```

3. Configure environment variables
```bash
# Copy .env.example to .env
copy .env.example .env

# Edit .env and add your MongoDB connection string
```

4. Start development servers
```bash
# Start both server and client
pnpm run dev

# Or start separately:
# Terminal 1 - Start backend
pnpm run server

# Terminal 2 - Start frontend
pnpm run client
```

5. Open http://localhost:3000 in your browser

## MongoDB Atlas Setup

1. Create a MongoDB Atlas account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Set up database access (username and password)
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get your connection string and add it to `.env`

## Azure Deployment

### Step 1: Create Azure Web App

1. Log in to Azure Portal (https://portal.azure.com)
2. Click "Create a resource" > "Web" > "Web App"
3. Fill in the details:
   - **App name**: Your unique app name
   - **Resource Group**: Create new or use existing
   - **Publish**: Code
   - **Runtime stack**: Node 18 LTS
   - **Operating System**: Windows or Linux
   - **Region**: Choose nearest to you
4. Click "Review + Create" then "Create"

### Step 2: Configure Application Settings

1. Navigate to your Web App in Azure Portal
2. Go to "Configuration" under Settings
3. Add these Application Settings:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `NODE_ENV`: production
   - `WEBSITE_NODE_DEFAULT_VERSION`: 18.0.0
4. Click "Save"

### Step 3: Deploy Using Git

#### Option A: Local Git Deployment

1. In Azure Portal, go to "Deployment Center"
2. Select "Local Git" as source
3. Copy the Git URL
4. In your local terminal:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add azure <your-azure-git-url>
git push azure master
```

#### Option B: GitHub Deployment

1. Push your code to GitHub
2. In Azure Portal, go to "Deployment Center"
3. Select "GitHub" as source
4. Authorize and select your repository
5. Azure will automatically deploy on push

### Step 4: Build Configuration

The application is configured with:
- `.deployment` - Tells Azure to use deploy.cmd
- `deploy.cmd` - Custom deployment script that:
  - Installs root dependencies
  - Installs client dependencies
  - Builds React app
  - Prepares for production
- `web.config` - IIS configuration for Node.js hosting

### Step 5: Verify Deployment

1. Navigate to `https://your-app-name.azurewebsites.net`
2. Check the health status indicator
3. Test the Users and Data features
4. Monitor logs in Azure Portal under "Log stream"

## API Endpoints

### Health Check
- `GET /api/health` - Server and database status

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Data
- `GET /api/data` - Get all data items
- `GET /api/data/:id` - Get data item by ID
- `POST /api/data` - Create new data item
- `PUT /api/data/:id` - Update data item
- `DELETE /api/data/:id` - Delete data item

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB Atlas connection string | Yes |
| `PORT` | Server port (default: 5000) | No |
| `NODE_ENV` | Environment (development/production) | Yes |

## Troubleshooting

### Common Issues

1. **Application not starting**
   - Check Azure logs in "Log stream"
   - Verify environment variables are set
   - Ensure MongoDB connection string is correct

2. **Database connection failed**
   - Verify MongoDB Atlas IP whitelist includes Azure IPs
   - Check connection string format
   - Ensure database user has correct permissions

3. **Build fails**
   - Check pnpm is available in Azure
   - Verify all dependencies are in package.json
   - Review deploy.cmd script logs

4. **404 errors on routes**
   - Verify web.config is properly configured
   - Check that client build was successful
   - Ensure Express serves static files in production

## Production Best Practices

- ✅ Environment variables for sensitive data
- ✅ Production build of React app
- ✅ Compression middleware enabled
- ✅ Helmet for security headers
- ✅ CORS configuration
- ✅ Error handling middleware
- ✅ MongoDB connection pooling
- ✅ Logging for monitoring

## License

MIT
