# Aithentic - AI-Based Assignment Grading & Analysis System

> **Aithentic** is an intelligent assignment grading system that leverages AI and machine learning to detect AI-generated content, plagiarism, and provide comprehensive analytics on student submissions.

![Node.js](https://img.shields.io/badge/Node.js-20.x-green?logo=node.js)
![Express](https://img.shields.io/badge/Express-5.x-lightgray?logo=express)
![AWS](https://img.shields.io/badge/AWS-DynamoDB%20|%20SageMaker%20|%20Lambda-orange?logo=amazon-aws)
![License](https://img.shields.io/badge/License-ISC-blue)

---

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Development](#development)
- [Contributing](#contributing)

---

## ✨ Features

### 🤖 AI Detection
- **AI-Generated Content Detection**: Identifies assignments that use AI tools (ChatGPT, Claude, etc.)
- **Plagiarism Detection**: Detects copied content and matching sources
- **Percentage Analysis**: Shows exact percentage of AI usage and plagiarism in each submission

### 📊 Analytics Dashboard
- **Real-time Dashboard**: View aggregate statistics across all assignments
- **Grade Distribution**: Visual charts showing grade distribution
- **AI Usage Breakdown**: Pie chart showing AI usage patterns
- **Submission Analytics**: Detailed metrics on submission counts and trends

### 📈 Individual Assignment Analysis
- **Detailed Reports**: In-depth analysis for each assignment
- **Grade vs AI Correlation**: Line charts showing relationships between grades and AI usage
- **Source Attribution**: Lists detected plagiarism sources
- **Highlighted Areas**: Shows specific sections flagged for AI generation

### 🔐 Secure Processing
- **AWS Integration**: Secure cloud processing with DynamoDB
- **Batch Processing**: Handle multiple assignments efficiently
- **Lambda Support**: Serverless AI analysis via AWS Lambda

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Port 5001)                 │
│                   Express + EJS Templates               │
│              Dashboard | Analytics | Reports             │
└────────────┬────────────────────────────────────────────┘
             │
             │ HTTP Requests
             │
┌────────────▼────────────────────────────────────────────┐
│                    Backend API (Port 5000)              │
│                     Express.js Server                   │
├─────────────────────────────────────────────────────────┤
│  Routes:                                                │
│  • /home         - Dashboard home data                 │
│  • /analytics    - All assignments analytics           │
│  • /analytics/:id - Individual assignment details      │
│  • /start-analysis - Trigger AWS Lambda processing    │
└────────────┬────────────────────────────────────────────┘
             │
             │ AWS SDK
             │
┌────────────▼────────────────────────────────────────────┐
│                   AWS Cloud Services                    │
├─────────────────────────────────────────────────────────┤
│  • DynamoDB: home_data, analysis_data,                 │
│              assignment_analysis_data tables           │
│  • SageMaker: ML model training & inference            │
│  • Lambda: Serverless analysis triggers                │
│  • S3: PDF storage and processing                      │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
aithentic/
├── backend/                          # Node.js Express API Server
│   ├── index.js                     # Main server entry point
│   ├── package.json                 # Backend dependencies
│   ├── routes/
│   │   ├── home.route.js           # Dashboard home endpoint
│   │   ├── analytics.route.js      # Analytics data endpoint
│   │   └── personal_analysis.route.js # Individual analysis endpoint
│   ├── model/
│   │   └── db/
│   │       └── db.js               # Mock data & exports
│   ├── middleware/
│   │   └── auth.js                 # Authentication middleware
│   ├── config/
│   │   └── database.js             # Database configuration
│   └── .env                        # Environment variables
│
├── frontend/                        # Express Frontend with EJS
│   ├── index.js                    # Frontend server entry point
│   ├── package.json                # Frontend dependencies
│   ├── views/
│   │   ├── index.ejs              # Landing page
│   │   ├── home.ejs               # Dashboard page
│   │   ├── analytics.ejs          # Analytics list page
│   │   ├── personal_analytics.ejs # Individual assignment page
│   │   └── partials/
│   │       └── navbar.ejs         # Navigation component
│   └── public/
│       ├── css/
│       │   ├── index.css          # Landing page styles
│       │   └── home.css           # Dashboard styles
│       └── js/
│
├── script/                         # AWS Setup & Data Processing Scripts
│   ├── setup.sh                   # AWS environment setup
│   ├── part1_S3PdfToText.js       # Extract text from PDF files
│   ├── part2_Sagemaker.js         # Train ML models with SageMaker
│   ├── part3_DynamoDb.js          # Load data into DynamoDB
│   ├── part4_Terminate.js         # Clean up AWS resources
│   ├── assignments/               # Sample assignment files
│   └── converted/                 # Processed assignment data
│
└── README.md                      # This file
```

---

## 🛠️ Tech Stack

### Backend
- **Framework**: Express.js 5.x
- **Runtime**: Node.js 20.x
- **Language**: JavaScript (ES Modules)
- **Package Manager**: pnpm 10.14.0

### Frontend
- **Framework**: Express.js (server-side rendering)
- **Templating**: EJS
- **Styling**: CSS3 with gradients and responsive design
- **Icons**: SVG-based UI icons

### Cloud Services (AWS)
- **Database**: DynamoDB (NoSQL)
- **ML**: AWS SageMaker (model training & inference)
- **Serverless**: AWS Lambda (event-triggered analysis)
- **Storage**: Amazon S3 (document storage)
- **Authentication**: JWT (jsonwebtoken)

### Key Dependencies
```json
{
  "Backend": {
    "@aws-sdk/client-dynamodb": "^3.932.0",
    "@aws-sdk/lib-dynamodb": "^3.932.0",
    "axios": "^1.13.2",
    "bcrypt": "^6.0.0",
    "jsonwebtoken": "^9.0.2"
  },
  "Frontend": {
    "ejs": "^3.1.10",
    "express": "^5.1.0"
  }
}
```

---

## 🚀 Installation

### Prerequisites
- Node.js 20.x or higher
- pnpm 10.14.0 or npm/yarn
- AWS Account with configured credentials
- Git

### Clone Repository
```bash
git clone https://github.com/kshitijkhanka24/aithentic.git
cd aithentic
```

### Install Dependencies

**Backend:**
```bash
cd backend
pnpm install
# or
npm install
```

**Frontend:**
```bash
cd ../frontend
pnpm install
# or
npm install
```

**Scripts (AWS Setup):**
```bash
cd ../script
pnpm install
# or
npm install
```

---

## ⚙️ Configuration

### Environment Variables

Create `.env` files in both `backend/` and `script/` directories:

**Backend `.env`:**
```env
# Server Configuration
BACKENDPORT=5000
NODE_ENV=development

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# Lambda Configuration
LAMBDAENDPOINT=https://your-lambda-endpoint.lambda.amazonaws.com

# Database Tables
DYNAMODB_HOME_TABLE=home_data
DYNAMODB_ANALYTICS_TABLE=analysis_data
DYNAMODB_ASSIGNMENTS_TABLE=assignment_analysis_data
```

**Frontend `.env`:**
```env
FRONTENDPORT=5001
NODE_ENV=development
BACKEND_API_URL=http://localhost:5000
```

**Script `.env`:**
```bash
# AWS Setup Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# S3 Configuration
S3_BUCKET_NAME=aithentic-assignments
S3_REGION=us-east-1

# SageMaker Configuration
SAGEMAKER_ROLE_ARN=arn:aws:iam::ACCOUNT_ID:role/SageMakerRole
SAGEMAKER_ENDPOINT_NAME=aithentic-endpoint
```

### AWS Setup

Run the setup scripts in order:

```bash
cd script

# 1. Extract text from PDF assignments
node part1_S3PdfToText.js

# 2. Train models with SageMaker
node part2_Sagemaker.js

# 3. Load data into DynamoDB
node part3_DynamoDb.js

# 4. (Optional) Cleanup resources
node part4_Terminate.js
```

---

## ▶️ Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
pnpm run dev
# Server running on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
pnpm run dev
# Application running on http://localhost:5001
```

### Production Mode

**Backend:**
```bash
cd backend
node index.js
```

**Frontend:**
```bash
cd frontend
node index.js
```

---

## 📡 API Endpoints

### Home Dashboard
```http
GET /home
```
Returns aggregate statistics for the dashboard.

**Response:**
```json
{
  "totalNoAssignments": 4,
  "analyzedAssignments": 2,
  "averageSubmissionCount": 68,
  "gradeDistribution": {
    "topGrade": 85,
    "bottomGrade": 20,
    "averageGrade": 60
  },
  "aiGeneratedAnalytics": {
    "averagePercentageOfAIUsed": 50,
    "countOfAssignmentsUsedAI": 42,
    "countOfAssignmentsUsedAIOver70": 30
  },
  "plagarismAnalytics": {
    "noOfPlagarisedAssignments": 4,
    "averagePercentageOfPlagarism": 80
  }
}
```

### Analytics List
```http
GET /analytics
```
Returns all assignment analytics data.

**Response:**
```json
[
  {
    "analyticsId": 1,
    "assignmentId": 1,
    "gradeReceived": 82,
    "aiGeneratedAnalytics": {
      "isAIUsed": true,
      "percentageOfAIUsed": 65,
      "highlightedAreaOfAIUse": ["introduction", "summary"]
    },
    "plagarismAnalytics": {
      "isPlagarised": false,
      "plagarisedPercentage": 0,
      "plagarisedFrom": []
    }
  }
]
```

### Individual Assignment Analysis
```http
GET /analytics/:id?page=1
```
Returns detailed analysis for a specific assignment with pagination.

**Parameters:**
- `id` (required): Assignment analytics ID
- `page` (optional): Page number for pagination (default: 1)

**Response:**
```json
{
  "data": [
    {
      "assignmentId": 1,
      "studentId": "STU001",
      "submissionDate": "2024-11-15",
      "gradeReceived": 82,
      "aiGeneratedAnalytics": {
        "isAIUsed": true,
        "percentageOfAIUsed": 65
      },
      "plagarismAnalytics": {
        "isPlagarised": false,
        "plagarisedPercentage": 0
      }
    }
  ],
  "totalCount": 68,
  "page": 1,
  "pageSize": 10,
  "totalPages": 7
}
```

### Start Analysis
```http
POST /start-analysis
```
Triggers AWS Lambda to analyze new assignments.

**Response:**
```json
{
  "message": "Analysis Started"
}
```

---

## 🗄️ Database Schema

### DynamoDB Tables

#### 1. `home_data`
Stores aggregate dashboard statistics.

| Key | Type | Description |
|-----|------|-------------|
| id | N (Primary Key) | Record ID (typically 1) |
| totalNoAssignments | N | Total assignments |
| analyzedAssignments | N | Completed analysis count |
| averageSubmissionCount | N | Average submissions |
| gradeDistribution | M | Grade stats object |
| aiGeneratedAnalytics | M | AI detection stats |
| plagarismAnalytics | M | Plagiarism stats |

#### 2. `analysis_data`
Stores per-class analytics summaries.

| Key | Type | Description |
|-----|------|-------------|
| analyticsId | N (Primary Key) | Class/course ID |
| submissionCount | N | Total submissions |
| gradeDistribution | M | Grade distribution |
| aiGeneratedAnalytics | M | AI usage stats |
| plagarismAnalytics | M | Plagiarism stats |

#### 3. `assignment_analysis_data`
Stores individual assignment analysis records.

| Key | Type | Description |
|-----|------|-------------|
| analyticsId | N | Class ID |
| assignmentId | N | Assignment ID |
| studentId | S | Student identifier |
| gradeReceived | N | Final grade |
| aiGeneratedAnalytics | M | AI analysis data |
| plagarismAnalytics | M | Plagiarism data |
| submissionDate | S | Submission timestamp |

---

## 👨‍💻 Development

### Project Scripts

**Run Full Server:**
```bash
chmod +x start.sh
./start.sh        # Run with auto-reload
```

**Backend Development:**
```bash
cd backend
pnpm run dev        # Run with auto-reload
npm test            # Run tests (configure in package.json)
```

**Frontend Development:**
```bash
cd frontend
pnpm run dev        # Run with auto-reload
```

### Code Organization

#### Adding New Routes

**Create** `backend/routes/new-route.js`:
```javascript
import express from "express";
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    // Your logic here
    res.json({ data: "value" });
  } catch (error) {
    res.status(500).json({ message: "Error" });
  }
});

export default router;
```

**Register** in `backend/index.js`:
```javascript
import newRouter from './routes/new-route.js';
app.use('/new-route', newRouter);
```

#### Adding New Views

Create `frontend/views/new-page.ejs`:
```ejs
<!DOCTYPE html>
<html>
<head>
  <title>New Page</title>
  <link rel="stylesheet" href="/css/new-page.css">
</head>
<body>
  <%- include('partials/navbar', { page: 'new-page' }) %>
  <div class="container">
    <!-- Content -->
  </div>
</body>
</html>
```

Register in `frontend/index.js`:
```javascript
app.get('/new-page', (req, res) => {
  res.render("new-page");
});
```

### Debugging

**Enable Detailed Logging:**
```bash
NODE_DEBUG=* node backend/index.js
```

**Check DynamoDB Connection:**
```javascript
// In routes, add:
console.log("DynamoDB Client:", ddbClient);
console.log("Command:", command);
```

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/your-feature`
3. **Commit** changes: `git commit -m 'Add your feature'`
4. **Push** to branch: `git push origin feature/your-feature`
5. **Open** a Pull Request

### Code Style
- Use ES6+ syntax
- Follow async/await patterns
- Add comments for complex logic
- Maintain consistent formatting

---

## 📝 License

This project is licensed under the ISC License - see the LICENSE file for details.

---

## 👥 Author

**Kshitij Khanka**
- GitHub: [@kshitijkhanka24](https://github.com/kshitijkhanka24)
- Email: kshitijkhanka2475@gmail.com

**Aditi Joshi**
- GitHub: [@aditijoshi0401](https://github.com/aditijoshi0401)
- Email: jaditi411@gmail.com

**Kanan Chopra**
- GitHub: [@kanan3005](https://github.com/kanan3005)
- Email: kananchopra437@gmail.com

---

## 🎯 Roadmap

- [ ] User authentication & authorization
- [ ] Real-time WebSocket updates
- [ ] Advanced ML model training
- [ ] Mobile app (React Native)
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Unit & integration tests
- [ ] Docker containerization
- [ ] CI/CD pipeline (GitHub Actions)

---

## 🐛 Known Issues

- Pagination endpoint needs optimization for large datasets
- Error handling could be more granular
- Frontend needs responsive mobile design improvements

---

## 📧 Support

For questions or issues:
1. Check existing [GitHub Issues](https://github.com/kshitijkhanka24/aithentic/issues)
2. Create a new issue with detailed description
3. Contact: kshitijkhanka24@gmail.com

---

**Last Updated:** November 2025
**Status:** In Active Development ⚙️