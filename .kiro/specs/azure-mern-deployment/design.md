# Design Document: Azure MERN Deployment

## Overview

This design covers the deployment of a MERN (MongoDB, Express, React, Node.js) stack application to Microsoft Azure cloud platform. The architecture leverages Azure App Service for hosting the Node.js backend and serving the React frontend, MongoDB Atlas for database services, and Azure DevOps or GitHub integration for continuous deployment. The solution emphasizes security through environment variable management, scalability through Azure's infrastructure, and operational simplicity through managed services.

The deployment strategy builds the React frontend using pnpm and serves it as static files from the Express backend, creating a unified deployment unit. This approach simplifies the infrastructure by requiring only a single Azure App Service instance while maintaining clear separation between frontend and backend code.

## Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
    end
    
    subgraph "Azure Cloud"
        subgraph "App Service"
            WebApp[Azure Web App<br/>Node.js Runtime]
            Express[Express Server<br/>Port 8080/443]
            Static[Static File Serving<br/>React Build]
        end
        
        AppConfig[App Service<br/>Configuration<br/>Environment Variables]
    end
    
    subgraph "Database Layer"
        Atlas[(MongoDB Atlas<br/>Cloud Database)]
    end
    
    subgraph "Deployment Sources"
        LocalGit[Local Git<br/>Deployment]
        GitHub[GitHub Actions<br/>CI/CD]
    end
    
    Browser -->|HTTPS| WebApp
    WebApp --> Express
    WebApp --> Static
    Express -->|API Requests| Express
    Express -->|Mongoose| Atlas
    AppConfig -.->|Inject Variables| Express
    LocalGit -->|Push| WebApp
    GitHub -->|Deploy| WebApp
    
    style WebApp fill:#0078d4
    style Atlas fill:#13aa52
    style Express fill:#68a063
    style Static fill:#61dafb
```

## Sequence Diagrams

### Deployment Flow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant Git as Git Repository
    participant Azure as Azure App Service
    participant Build as Build Process
    participant App as Running Application
    participant Atlas as MongoDB Atlas
    
    Dev->>Git: Push code changes
    Git->>Azure: Trigger deployment webhook
    Azure->>Build: Pull source code
    Build->>Build: npm install (backend)
    Build->>Build: cd client && pnpm install
    Build->>Build: pnpm build (React)
    Build->>Build: Copy build to server/public
    Azure->>App: Restart with new code
    App->>Atlas: Test database connection
    Atlas-->>App: Connection successful
    App-->>Azure: Application ready
    Azure-->>Dev: Deployment complete
```

### Runtime Request Flow

```mermaid
sequenceDiagram
    participant Client as Web Browser
    participant AppService as Azure App Service
    participant Express as Express Server
    participant Static as Static Files
    participant API as API Routes
    participant Mongo as MongoDB Atlas
    
    Client->>AppService: GET /
    AppService->>Express: Route request
    Express->>Static: Serve index.html
    Static-->>Client: React application
    
    Client->>AppService: GET /api/users
    AppService->>Express: Route request
    Express->>API: Handle API request
    API->>Mongo: Query database
    Mongo-->>API: Return data
    API-->>Express: Format response
    Express-->>Client: JSON response
```


## Components and Interfaces

### Component 1: Azure App Service Instance

**Purpose**: Hosts the Node.js application including both Express backend and built React frontend

**Configuration**:
```typescript
interface AppServiceConfig {
  name: string                    // Unique app name (e.g., "my-mern-app")
  resourceGroup: string           // Azure resource group name
  plan: string                    // App Service Plan (e.g., "B1", "S1", "P1V2")
  runtime: string                 // "NODE|18-lts" or "NODE|20-lts"
  region: string                  // Azure region (e.g., "eastus", "westeurope")
  httpsOnly: boolean              // Force HTTPS redirects
  alwaysOn: boolean              // Keep app warm (not available in Free tier)
}
```

**Responsibilities**:
- Run Node.js runtime environment
- Execute Express server process
- Serve static React files
- Handle SSL/TLS termination
- Load balance traffic (if scaled out)
- Inject environment variables from App Configuration

**Startup Command**: `node server.js` or `npm start` (configured in package.json)

### Component 2: Express Backend Server

**Purpose**: Provides REST API endpoints and serves the React frontend as static files

**Interface**:
```typescript
interface ExpressServer {
  // Core server functions
  initialize(): Promise<void>
  configureMiddleware(): void
  registerRoutes(): void
  connectDatabase(): Promise<void>
  startServer(port: number): Promise<void>
  
  // Health check endpoint
  healthCheck(): { status: string; timestamp: Date }
}

// Server configuration
interface ServerConfig {
  port: number                    // Default: process.env.PORT || 8080
  mongoUri: string               // MongoDB Atlas connection string
  nodeEnv: string                // 'development' | 'production'
  corsOrigins: string[]          // Allowed CORS origins
  sessionSecret: string          // Session encryption key
}
```

**Responsibilities**:
- Handle HTTP requests and responses
- Route API requests to appropriate controllers
- Serve React build files from `/public` or `/client/build`
- Manage database connections via Mongoose
- Implement authentication and authorization
- Handle errors and logging
- Apply security middleware (helmet, cors)


### Component 3: React Frontend Application

**Purpose**: Provides user interface and communicates with backend API

**Build Configuration**:
```typescript
interface ReactBuildConfig {
  buildCommand: string            // "pnpm build"
  outputDirectory: string         // "client/build"
  publicUrl: string              // "/" or custom domain
  apiBaseUrl: string             // Backend API URL (for production)
  buildTools: {
    packageManager: "pnpm"
    nodeVersion: string          // "18.x" or "20.x"
  }
}
```

**Runtime Interface** (consumed by Express):
```typescript
interface StaticFileConfig {
  root: string                   // Path to build directory
  fallback: string               // "index.html" for SPA routing
  cacheControl: string           // Cache headers for static assets
  extensions: string[]           // ['html', 'js', 'css', 'json']
}
```

**Responsibilities**:
- Provide interactive user interface
- Make API requests to Express backend
- Handle client-side routing (React Router)
- Manage application state (Redux, Context, etc.)
- Display data received from API
- Handle form submissions and user input

**Build Output**:
- `index.html` - Entry point
- `/static/js/*.js` - JavaScript bundles
- `/static/css/*.css` - Stylesheets
- `/static/media/*` - Images and assets

### Component 4: MongoDB Atlas Database

**Purpose**: Provides managed MongoDB database service in the cloud

**Connection Interface**:
```typescript
interface MongoDBConfig {
  connectionString: string        // mongodb+srv://user:pass@cluster.mongodb.net/dbname
  options: {
    useNewUrlParser: boolean     // true
    useUnifiedTopology: boolean  // true
    retryWrites: boolean         // true
    w: string                    // 'majority'
    maxPoolSize: number          // 10 (connection pool size)
    serverSelectionTimeoutMS: number  // 5000
  }
}

interface DatabaseConnection {
  connect(): Promise<void>
  disconnect(): Promise<void>
  getConnection(): mongoose.Connection
  healthCheck(): Promise<boolean>
}
```

**Responsibilities**:
- Store application data persistently
- Handle database queries and updates
- Provide data replication and backup
- Scale storage automatically
- Manage database security and access control


### Component 5: Deployment Pipeline

**Purpose**: Automates the process of deploying code changes to Azure

**Interface** (Azure Deployment Configuration):
```typescript
interface DeploymentConfig {
  source: 'LocalGit' | 'GitHub' | 'GitHubActions'
  branch: string                 // 'main' or 'production'
  buildCommands: string[]        // Pre-deployment build steps
  startupCommand: string         // Post-deployment startup command
  nodeVersion: string            // Node.js version to use
}

// For GitHub Actions
interface GitHubActionsConfig {
  workflowFile: string           // .github/workflows/azure-deploy.yml
  trigger: {
    branches: string[]           // ['main']
    paths: string[]              // ['**'] or specific paths
  }
  secrets: {
    azureCredentials: string     // AZURE_CREDENTIALS
    publishProfile: string       // AZURE_WEBAPP_PUBLISH_PROFILE
  }
}
```

**Responsibilities**:
- Pull latest code from repository
- Install backend dependencies (npm install)
- Install frontend dependencies (cd client && pnpm install)
- Build React frontend (cd client && pnpm build)
- Copy build artifacts to appropriate location
- Restart application server
- Validate deployment success

## Data Models

### Environment Configuration Model

```typescript
interface EnvironmentVariables {
  // Node.js configuration
  NODE_ENV: 'development' | 'production' | 'staging'
  PORT: number                   // Azure sets this automatically (usually 8080 or 443)
  
  // MongoDB Atlas configuration
  MONGO_URI: string              // Full connection string with credentials
  DB_NAME: string               // Database name
  
  // Application secrets
  JWT_SECRET: string            // For authentication tokens
  SESSION_SECRET: string        // For session encryption
  
  // API keys (if applicable)
  API_KEY?: string              // Third-party API keys
  
  // Frontend configuration
  REACT_APP_API_URL?: string    // Backend API URL (for client-side)
  
  // Azure-specific
  WEBSITE_NODE_DEFAULT_VERSION?: string  // Node.js version
  SCM_DO_BUILD_DURING_DEPLOYMENT?: boolean  // Enable build on deploy
}
```

**Validation Rules**:
- `MONGO_URI` must be a valid MongoDB connection string starting with `mongodb+srv://` or `mongodb://`
- `PORT` should not be hardcoded; use `process.env.PORT` to allow Azure to assign it
- `NODE_ENV` must be set to `production` for production deployments
- All secrets must be stored in Azure App Service Configuration, never in code
- `JWT_SECRET` and `SESSION_SECRET` should be at least 32 characters long


### Deployment Configuration Model

```typescript
interface AzureDeploymentConfig {
  // Azure CLI deployment
  subscriptionId: string
  resourceGroupName: string
  webAppName: string
  appServicePlan: {
    name: string
    sku: 'F1' | 'B1' | 'B2' | 'B3' | 'S1' | 'S2' | 'S3' | 'P1V2' | 'P2V2' | 'P3V2'
    tier: 'Free' | 'Basic' | 'Standard' | 'Premium'
  }
  
  // Deployment settings
  deployment: {
    type: 'git' | 'github' | 'zip'
    buildProvider: 'AppServiceBuildService' | 'GitHubActions'
    deploymentBranch: string
  }
  
  // Build configuration
  build: {
    preBuildCommand?: string     // Commands before build
    postBuildCommand?: string    // Commands after build
    installCommand: string       // "npm install"
    buildCommand: string         // "cd client && pnpm install && pnpm build"
  }
}
```

**Validation Rules**:
- `webAppName` must be globally unique across all Azure App Services
- `webAppName` must be 2-60 characters, alphanumeric and hyphens only
- Free tier (F1) does not support Always On, custom domains with SSL, or deployment slots
- `resourceGroupName` should follow organization naming conventions
- Build commands must handle both backend and frontend dependencies

### Project Structure Model

```typescript
interface MERNProjectStructure {
  root: {
    'package.json': PackageJson          // Backend dependencies
    'server.js': string                  // Express server entry point
    '.deployment': DeploymentConfig      // Azure deployment config
    '.gitignore': string
    'web.config'?: string                // IIS config (optional)
  }
  
  client: {
    'package.json': PackageJson          // Frontend dependencies (uses pnpm)
    'src/': ReactSource
    'public/': PublicAssets
    'build/': ReactBuild                 // Generated by pnpm build
  }
  
  server: {
    'routes/': APIRoutes
    'models/': MongooseModels
    'controllers/': BusinessLogic
    'middleware/': ExpressMiddleware
    'config/': Configuration
  }
}
```

**Validation Rules**:
- Root `package.json` must include build script for client
- `server.js` must listen on `process.env.PORT`
- Client build output must be served by Express
- `.gitignore` must exclude `node_modules`, `.env`, and `client/build`
- `.deployment` file must specify correct project path if not at root


## Algorithmic Pseudocode

### Main Deployment Algorithm

```pascal
ALGORITHM deployMERNToAzure(config)
INPUT: config of type AzureDeploymentConfig
OUTPUT: deploymentResult of type DeploymentResult

BEGIN
  ASSERT config.webAppName IS NOT EMPTY
  ASSERT config.subscriptionId IS VALID
  ASSERT config.resourceGroupName IS NOT EMPTY
  
  // Step 1: Create Azure Resources
  resourceGroup ← createResourceGroup(config.resourceGroupName, config.region)
  ASSERT resourceGroup.provisioningState = "Succeeded"
  
  appServicePlan ← createAppServicePlan(config.appServicePlan)
  ASSERT appServicePlan.provisioningState = "Succeeded"
  
  webApp ← createWebApp(config.webAppName, appServicePlan.id)
  ASSERT webApp.state = "Running"
  
  // Step 2: Configure Application Settings
  envVariables ← collectEnvironmentVariables()
  FOR each variable IN envVariables DO
    setAppSetting(webApp.id, variable.key, variable.value)
  END FOR
  
  // Step 3: Configure Deployment Source
  IF config.deployment.type = "git" THEN
    deploymentCredentials ← enableLocalGit(webApp.id)
    gitUrl ← deploymentCredentials.gitUrl
    DISPLAY "Git URL: " + gitUrl
  ELSE IF config.deployment.type = "github" THEN
    configureGitHubDeployment(webApp.id, config.githubRepo)
  END IF
  
  // Step 4: Deploy Application Code
  IF config.deployment.type = "git" THEN
    executeGitPush(gitUrl, "main")
  ELSE IF config.deployment.type = "github" THEN
    triggerGitHubAction(config.githubRepo, "main")
  END IF
  
  // Step 5: Verify Deployment
  deploymentStatus ← waitForDeployment(webApp.id, timeout: 600)
  ASSERT deploymentStatus = "Success"
  
  healthCheck ← verifyApplicationHealth(webApp.defaultHostName)
  ASSERT healthCheck.status = "healthy"
  
  RETURN DeploymentResult(
    success: true,
    webAppUrl: "https://" + webApp.defaultHostName,
    deploymentId: deploymentStatus.id
  )
END
```

**Preconditions:**
- Azure CLI installed and authenticated
- Valid Azure subscription with sufficient permissions
- MongoDB Atlas cluster created and accessible
- Source code repository contains valid MERN application
- All required environment variables are defined

**Postconditions:**
- Azure resources are created and running
- Application is deployed and accessible via HTTPS
- Database connection is established and functional
- Health check endpoint returns successful response
- Deployment status is recorded

**Loop Invariants:**
- All environment variables are set before application starts
- Each Azure resource creation is verified before proceeding to next step


### Build Process Algorithm

```pascal
ALGORITHM buildMERNApplication(projectPath)
INPUT: projectPath of type String (absolute path to project root)
OUTPUT: buildResult of type BuildResult

BEGIN
  ASSERT directoryExists(projectPath)
  ASSERT fileExists(projectPath + "/package.json")
  ASSERT fileExists(projectPath + "/client/package.json")
  
  // Step 1: Install Backend Dependencies
  DISPLAY "Installing backend dependencies..."
  changeDirectory(projectPath)
  exitCode1 ← executeCommand("npm install --production")
  ASSERT exitCode1 = 0
  
  // Step 2: Install Frontend Dependencies with pnpm
  DISPLAY "Installing frontend dependencies with pnpm..."
  changeDirectory(projectPath + "/client")
  
  // Ensure pnpm is available
  IF NOT commandExists("pnpm") THEN
    DISPLAY "Installing pnpm globally..."
    exitCode2 ← executeCommand("npm install -g pnpm")
    ASSERT exitCode2 = 0
  END IF
  
  exitCode3 ← executeCommand("pnpm install --frozen-lockfile")
  ASSERT exitCode3 = 0
  
  // Step 3: Build React Frontend
  DISPLAY "Building React application..."
  exitCode4 ← executeCommand("pnpm build")
  ASSERT exitCode4 = 0
  ASSERT directoryExists(projectPath + "/client/build")
  
  // Step 4: Prepare Static Files for Express
  DISPLAY "Copying build artifacts..."
  buildOutput ← projectPath + "/client/build"
  serverPublic ← projectPath + "/server/public"
  
  IF NOT directoryExists(serverPublic) THEN
    createDirectory(serverPublic)
  END IF
  
  copyDirectory(buildOutput, serverPublic)
  ASSERT directoryExists(serverPublic + "/static")
  ASSERT fileExists(serverPublic + "/index.html")
  
  // Step 5: Verify Build Artifacts
  buildSize ← calculateDirectorySize(serverPublic)
  DISPLAY "Build size: " + buildSize + " bytes"
  
  RETURN BuildResult(
    success: true,
    buildPath: serverPublic,
    buildSize: buildSize,
    timestamp: currentTimestamp()
  )
END
```

**Preconditions:**
- Project directory exists and contains valid MERN structure
- `package.json` files exist in root and client directories
- Node.js and npm are installed and accessible
- Sufficient disk space for dependencies and build artifacts
- Internet connection available for package downloads

**Postconditions:**
- All backend dependencies installed in `node_modules`
- All frontend dependencies installed in `client/node_modules`
- React application built successfully
- Build artifacts copied to server's static file directory
- Build result contains verification information

**Loop Invariants:**
- Each command execution is verified before proceeding
- All intermediate artifacts are validated before copying


### Server Initialization Algorithm

```pascal
ALGORITHM initializeExpressServer(config)
INPUT: config of type ServerConfig
OUTPUT: server of type ExpressServer

BEGIN
  ASSERT config.port IS DEFINED
  ASSERT config.mongoUri IS NOT EMPTY
  ASSERT config.mongoUri STARTS WITH "mongodb"
  
  // Step 1: Create Express Application
  app ← createExpressApp()
  
  // Step 2: Configure Middleware
  app.use(cors({
    origin: config.corsOrigins,
    credentials: true
  }))
  app.use(helmet())
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))
  
  IF config.nodeEnv = "development" THEN
    app.use(morgan("dev"))
  END IF
  
  // Step 3: Connect to MongoDB Atlas
  DISPLAY "Connecting to MongoDB Atlas..."
  TRY
    connection ← mongoose.connect(config.mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000
    })
    ASSERT connection.readyState = 1  // Connected
    DISPLAY "Database connected successfully"
  CATCH error
    DISPLAY "Database connection failed: " + error.message
    EXIT WITH ERROR
  END TRY
  
  // Step 4: Register API Routes
  app.use("/api/users", userRoutes)
  app.use("/api/auth", authRoutes)
  app.use("/api/data", dataRoutes)
  
  // Step 5: Serve Static React Files (Production)
  IF config.nodeEnv = "production" THEN
    staticPath ← path.join(__dirname, "server/public")
    app.use(express.static(staticPath))
    
    // Handle React routing - serve index.html for all non-API routes
    app.get("*", (req, res) => {
      IF NOT req.path STARTS WITH "/api" THEN
        res.sendFile(path.join(staticPath, "index.html"))
      END IF
    })
  END IF
  
  // Step 6: Add Health Check Endpoint
  app.get("/api/health", (req, res) => {
    dbStatus ← mongoose.connection.readyState = 1 ? "connected" : "disconnected"
    res.json({
      status: "healthy",
      timestamp: Date.now(),
      database: dbStatus,
      environment: config.nodeEnv
    })
  })
  
  // Step 7: Error Handling Middleware
  app.use((error, req, res, next) => {
    DISPLAY "Error: " + error.message
    statusCode ← error.statusCode OR 500
    res.status(statusCode).json({
      error: error.message,
      stack: config.nodeEnv = "development" ? error.stack : undefined
    })
  })
  
  // Step 8: Start Server
  port ← config.port
  server ← app.listen(port, () => {
    DISPLAY "Server running on port " + port
    DISPLAY "Environment: " + config.nodeEnv
  })
  
  ASSERT server.listening = true
  
  RETURN server
END
```

**Preconditions:**
- Express and required middleware packages are installed
- MongoDB connection string is valid and accessible
- Port is available and not blocked by firewall
- Static files exist if in production mode
- Required route handlers are defined

**Postconditions:**
- Express server is listening on specified port
- Database connection is established and verified
- All middleware is properly configured
- API routes are registered and accessible
- Static files are served for production builds
- Health check endpoint is available
- Error handling is active

**Loop Invariants:**
- Middleware is applied in correct order
- Each route registration is successful before proceeding


### Environment Configuration Algorithm

```pascal
ALGORITHM configureAzureAppSettings(webAppId, variables)
INPUT: webAppId of type String, variables of type EnvironmentVariables
OUTPUT: configResult of type ConfigurationResult

BEGIN
  ASSERT webAppId IS NOT EMPTY
  ASSERT variables.MONGO_URI IS NOT EMPTY
  
  settings ← []
  errorList ← []
  
  // Step 1: Validate Required Variables
  requiredVars ← ["NODE_ENV", "MONGO_URI", "JWT_SECRET", "SESSION_SECRET"]
  
  FOR each varName IN requiredVars DO
    ASSERT variables[varName] IS DEFINED AND variables[varName] IS NOT EMPTY
    IF variables[varName] IS EMPTY THEN
      errorList.add("Missing required variable: " + varName)
    END IF
  END FOR
  
  IF errorList IS NOT EMPTY THEN
    RETURN ConfigurationResult(success: false, errors: errorList)
  END IF
  
  // Step 2: Validate MongoDB URI Format
  IF NOT (variables.MONGO_URI STARTS WITH "mongodb://" OR 
          variables.MONGO_URI STARTS WITH "mongodb+srv://") THEN
    errorList.add("Invalid MongoDB URI format")
    RETURN ConfigurationResult(success: false, errors: errorList)
  END IF
  
  // Step 3: Set Application Settings in Azure
  FOR each key IN keys(variables) DO
    value ← variables[key]
    
    TRY
      result ← azureClient.setAppSetting(webAppId, key, value)
      ASSERT result.success = true
      settings.add({key: key, status: "configured"})
      DISPLAY "Set " + key + " successfully"
    CATCH error
      errorList.add("Failed to set " + key + ": " + error.message)
      settings.add({key: key, status: "failed"})
    END TRY
  END FOR
  
  // Step 4: Configure Build Settings
  buildSettings ← {
    "SCM_DO_BUILD_DURING_DEPLOYMENT": "true",
    "WEBSITE_NODE_DEFAULT_VERSION": "18-lts",
    "POST_BUILD_COMMAND": "cd client && pnpm install && pnpm build"
  }
  
  FOR each key IN keys(buildSettings) DO
    azureClient.setAppSetting(webAppId, key, buildSettings[key])
  END FOR
  
  // Step 5: Verify Configuration
  configuredSettings ← azureClient.getAppSettings(webAppId)
  
  FOR each varName IN requiredVars DO
    ASSERT varName IN keys(configuredSettings)
  END FOR
  
  DISPLAY "Configuration completed. Total settings: " + length(settings)
  
  RETURN ConfigurationResult(
    success: errorList IS EMPTY,
    configuredCount: length(settings),
    errors: errorList,
    settings: settings
  )
END
```

**Preconditions:**
- Azure Web App exists and is accessible
- User has permissions to modify app settings
- All required environment variables are provided
- MongoDB URI is valid and accessible
- JWT and session secrets are securely generated

**Postconditions:**
- All required environment variables are set in Azure
- Build configuration is properly set
- MongoDB connection string is securely stored
- Configuration can be retrieved and verified
- Application can access all settings at runtime

**Loop Invariants:**
- Each setting is validated before being applied
- Failed settings are recorded in error list
- Configuration count matches number of successful operations


## Key Functions with Formal Specifications

### Function 1: createAzureResources()

```typescript
function createAzureResources(config: AzureDeploymentConfig): Promise<AzureResources>
```

**Preconditions:**
- `config.subscriptionId` is a valid GUID
- `config.resourceGroupName` is 1-90 characters, alphanumeric, periods, underscores, hyphens, parentheses
- `config.webAppName` is globally unique across Azure and 2-60 characters
- User is authenticated with Azure CLI or has valid service principal credentials
- Subscription has sufficient quota for requested SKU

**Postconditions:**
- Resource group exists in specified region
- App Service Plan exists with requested SKU
- Web App exists and is in "Running" state
- Web App has Node.js runtime configured
- Returns object containing IDs of all created resources
- If any resource creation fails, previously created resources are not automatically deleted (idempotent)

**Loop Invariants:** N/A

---

### Function 2: buildReactFrontend()

```typescript
function buildReactFrontend(clientPath: string): Promise<BuildResult>
```

**Preconditions:**
- `clientPath` is a valid directory path
- `clientPath/package.json` exists and contains valid JSON
- pnpm is installed globally or can be installed
- Node.js version is compatible with React application (>=14.x)
- Sufficient disk space for node_modules and build output

**Postconditions:**
- `clientPath/build` directory exists
- `clientPath/build/index.html` exists
- `clientPath/build/static` directory exists and contains JS/CSS bundles
- Build artifacts are optimized for production (minified, tree-shaken)
- Returns `BuildResult` with success status and build metadata
- Build process exits with code 0 on success

**Loop Invariants:**
- During dependency installation: each package is validated before installation
- During build: all source files are processed in dependency order

---

### Function 3: connectToMongoDB()

```typescript
function connectToMongoDB(uri: string, options: MongooseOptions): Promise<mongoose.Connection>
```

**Preconditions:**
- `uri` is a non-empty string starting with `mongodb://` or `mongodb+srv://`
- MongoDB Atlas cluster is running and accessible from Azure IP range
- Network security rules allow connection from Azure App Service
- Username and password in URI are URL-encoded
- Database name is specified in URI or options

**Postconditions:**
- Connection state is `1` (connected)
- Connection object is returned and can execute queries
- Connection pool is initialized with configured size
- Error event listeners are attached
- On connection failure, throws error with descriptive message
- Connection retries are configured according to options

**Loop Invariants:** N/A (single connection attempt with internal retries)

---

### Function 4: deployToAzure()

```typescript
function deployToAzure(
  webAppName: string,
  resourceGroup: string,
  deploymentSource: DeploymentSource
): Promise<DeploymentResult>
```

**Preconditions:**
- Web App exists and is in "Running" state
- Deployment credentials are configured (for Git) or GitHub connection is authorized
- Source code repository is accessible
- Repository contains valid MERN application structure
- All required files (.deployment, package.json) are present

**Postconditions:**
- Latest code is deployed to Azure App Service
- Build process completed successfully
- Application is restarted with new code
- Health check endpoint returns successful response
- Deployment status is "Success" in Azure portal
- Returns `DeploymentResult` with deployment ID and URL
- Old application version remains available until new version is verified

**Loop Invariants:**
- During deployment: each build step completes successfully before proceeding to next


### Function 5: configureEnvironmentVariables()

```typescript
function configureEnvironmentVariables(
  webAppId: string,
  variables: Record<string, string>
): Promise<ConfigurationResult>
```

**Preconditions:**
- `webAppId` is a valid Azure resource ID
- `variables` contains all required keys: NODE_ENV, MONGO_URI, JWT_SECRET, SESSION_SECRET
- Each variable value is a non-empty string
- MONGO_URI format is valid MongoDB connection string
- User has "Contributor" or "Web App Contributor" role on the resource

**Postconditions:**
- All variables are stored in Azure App Service Configuration
- Variables are accessible via `process.env` in application runtime
- Variables are encrypted at rest in Azure
- Configuration change triggers application restart
- Returns result indicating success/failure for each variable
- No sensitive data is logged or returned in plain text

**Loop Invariants:**
- Each variable is validated before being set
- Previously set variables remain unchanged if subsequent operations fail

---

### Function 6: serveReactApp()

```typescript
function serveReactApp(app: Express, buildPath: string): void
```

**Preconditions:**
- `app` is a valid Express application instance
- `buildPath` is a valid directory path
- `buildPath/index.html` exists
- Express static middleware is not already configured for the same path
- Build path is readable by the Node.js process

**Postconditions:**
- Static files are served from `buildPath`
- GET requests to non-API routes return `index.html`
- React Router client-side routing works correctly
- Static assets (JS, CSS, images) are served with appropriate MIME types
- Cache headers are set for static assets
- API routes are not affected by catch-all route

**Loop Invariants:** N/A

---

### Function 7: validateDeploymentConfiguration()

```typescript
function validateDeploymentConfiguration(config: AzureDeploymentConfig): ValidationResult
```

**Preconditions:**
- `config` object is defined and not null
- Config contains all required fields

**Postconditions:**
- Returns `ValidationResult` with `isValid: true` if all checks pass
- Returns array of validation errors if any checks fail
- No side effects on input configuration
- Validation is deterministic (same input produces same output)
- All validation rules are checked even if early failures are found

**Loop Invariants:**
- During validation: each rule is checked independently
- Error list accumulates all violations

**Validation Rules Checked:**
- webAppName is 2-60 characters, alphanumeric and hyphens
- webAppName does not start or end with hyphen
- resourceGroupName follows Azure naming conventions
- Region is a valid Azure region code
- SKU is a valid App Service Plan tier
- Node.js version is supported by Azure
- MongoDB URI format is correct
- Required environment variables are present


## Example Usage

### Example 1: Deploy Using Azure CLI

```typescript
// Configuration
const deployConfig: AzureDeploymentConfig = {
  subscriptionId: "12345678-1234-1234-1234-123456789abc",
  resourceGroupName: "mern-app-rg",
  webAppName: "my-mern-application",
  region: "eastus",
  appServicePlan: {
    name: "mern-app-plan",
    sku: "B1",
    tier: "Basic"
  },
  deployment: {
    type: "git",
    buildProvider: "AppServiceBuildService",
    deploymentBranch: "main"
  },
  build: {
    installCommand: "npm install",
    buildCommand: "cd client && pnpm install && pnpm build"
  }
}

// Environment variables
const envVars: EnvironmentVariables = {
  NODE_ENV: "production",
  PORT: 8080,
  MONGO_URI: "mongodb+srv://user:password@cluster.mongodb.net/mydb?retryWrites=true&w=majority",
  DB_NAME: "mydb",
  JWT_SECRET: "your-super-secret-jwt-key-min-32-chars",
  SESSION_SECRET: "your-super-secret-session-key-min-32-chars"
}

// Step 1: Create Azure resources
const resources = await createAzureResources(deployConfig)
console.log(`Web App created: ${resources.webApp.defaultHostName}`)

// Step 2: Configure environment variables
const configResult = await configureEnvironmentVariables(
  resources.webApp.id,
  envVars
)
if (!configResult.success) {
  throw new Error(`Configuration failed: ${configResult.errors}`)
}

// Step 3: Enable Local Git deployment
const gitCredentials = await enableLocalGit(resources.webApp.id)
console.log(`Git URL: ${gitCredentials.gitUrl}`)

// Step 4: Deploy code via Git
await executeGitPush(gitCredentials.gitUrl, "main")

// Step 5: Verify deployment
const health = await checkHealth(`https://${resources.webApp.defaultHostName}/api/health`)
console.log(`Deployment status: ${health.status}`)
```

---

### Example 2: Express Server Setup

```typescript
// server.js
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import helmet from 'helmet'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Initialize Express
const app = express()

// Configuration from environment
const config: ServerConfig = {
  port: process.env.PORT || 8080,
  mongoUri: process.env.MONGO_URI!,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  sessionSecret: process.env.SESSION_SECRET!
}

// Middleware
app.use(helmet())
app.use(cors({ origin: config.corsOrigins, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Connect to MongoDB
mongoose.connect(config.mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => {
  console.error('MongoDB connection error:', err)
  process.exit(1)
})

// API Routes
app.use('/api/users', userRoutes)
app.use('/api/auth', authRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  })
})

// Serve React static files in production
if (config.nodeEnv === 'production') {
  const buildPath = path.join(__dirname, 'server/public')
  app.use(express.static(buildPath))
  
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(buildPath, 'index.html'))
    }
  })
}

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.statusCode || 500).json({
    error: err.message,
    ...(config.nodeEnv === 'development' && { stack: err.stack })
  })
})

// Start server
app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`)
  console.log(`Environment: ${config.nodeEnv}`)
})
```

