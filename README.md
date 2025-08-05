# Digital Testbed - Model-Based Systems Engineering Platform

A comprehensive Digital Testbed platform with an interactive V-Model diagram, requirements management, SysML integration, and verification tracking. Built with React + TypeScript frontend and Python FastAPI backend, featuring a Palantir Foundry-inspired dark theme.

## 🚀 Features

### Core MBSE Functionality
- **Interactive V-Model Diagram**: Clickable stages with real-time progress tracking
- **Requirements Management**: Full traceability from stakeholder needs to implementation
- **SysML Integration**: Connect to Cameo Systems Modeler for real-time model viewing
- **Verification Dashboard**: Test case management with traceability matrix
- **Component Tracking**: System architecture and component lifecycle management

### Technical Features
- **Real-time Updates**: WebSocket-based live updates across all views
- **Dark Theme UI**: Palantir Foundry-inspired design with smooth animations
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Type Safety**: Full TypeScript coverage for frontend and backend
- **API Integration**: RESTful API with OpenAPI documentation

### Integration Capabilities
- **Cameo Systems Modeler**: SysML diagram viewing and export
- **IBM DOORS Next**: Requirements synchronization
- **USD/Omniverse**: 3D model integration (placeholder)
- **Test Automation**: Integration with CI/CD pipelines

## 🏗️ Architecture

```
Digital Testbed
├── Frontend (React + TypeScript)
│   ├── V-Model Diagram (SVG-based)
│   ├── Requirements Management
│   ├── SysML Viewer
│   ├── Verification Dashboard
│   └── Real-time Updates (WebSocket)
├── Backend (Python FastAPI)
│   ├── MBSE Service
│   ├── Cameo Integration
│   ├── DOORS Integration
│   └── WebSocket Manager
└── External Integrations
    ├── Cameo Systems Modeler
    ├── IBM DOORS Next
    └── USD/Omniverse
```

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Lucide React** for icons
- **React Router** for navigation
- **Zustand** for state management

### Backend
- **FastAPI** with Python 3.9+
- **Pydantic** for data validation
- **SQLAlchemy** for database ORM
- **WebSockets** for real-time communication
- **Redis** for caching and message queuing
- **Celery** for background tasks

### External Tools
- **Cameo Systems Modeler** (SysML)
- **IBM DOORS Next** (Requirements)
- **USD/Omniverse** (3D Models)

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.9+
- PostgreSQL (optional, for production)
- Redis (optional, for caching)

### Frontend Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```

### Backend Setup

1. **Create virtual environment**:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Start development server**:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

4. **Access API documentation**:
   ```
   http://localhost:8000/docs
   ```

## 🎯 Usage

### V-Model View
1. Navigate to the V-Model tab
2. Click on any stage to view details
3. See real-time progress and status updates
4. View linked requirements, components, and artifacts

### Requirements Management
1. Go to Requirements tab
2. Filter by status, type, or search terms
3. View traceability to components and tests
4. Update requirement status and details

### SysML Integration
1. Access SysML Models tab
2. Connect to Cameo Systems Modeler
3. View and export SysML diagrams
4. Link diagrams to V-Model stages

### Verification Dashboard
1. Navigate to Verification tab
2. View test case statistics and status
3. Run tests and view results
4. Check traceability matrix coverage

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost/mbse_db

# Redis
REDIS_URL=redis://localhost:6379

# Cameo Integration
CAMEO_URL=http://localhost:8080
CAMEO_USERNAME=admin
CAMEO_PASSWORD=password

# DOORS Integration
DOORS_URL=http://localhost:8081
DOORS_USERNAME=admin
DOORS_PASSWORD=password

# Security
SECRET_KEY=your-secret-key-here
```

### Frontend Configuration

Update `vite.config.ts` for API proxy settings:

```typescript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
```

## 🧪 Testing

### Frontend Tests
```bash
npm run test
```

### Backend Tests
```bash
cd backend
pytest
```

## 📊 Data Models

### V-Model Stages
- **Decomposition Phase**: Stakeholder Needs → System Requirements → High-Level Design → Detailed Design
- **Integration Phase**: Unit Tests → Integration Tests → System Verification → Operational Validation

### Requirements
- Functional, Non-functional, Interface, and Constraint types
- Priority levels (Low, Medium, High, Critical)
- Status tracking (Draft, Review, Approved, Implemented, Verified)

### Components
- System architecture components
- Status tracking (Design, Development, Testing, Deployed)
- Parent-child relationships

### Test Cases
- Unit, Integration, System, and Acceptance tests
- Status tracking with results history
- Traceability to requirements and components

## 🔌 API Endpoints

### Projects
- `GET /api/projects` - List all projects
- `GET /api/projects/{id}` - Get project details
- `POST /api/projects` - Create new project

### V-Model
- `GET /api/projects/{id}/v-model` - Get V-Model stages
- `PUT /api/projects/{id}/v-model/{stage_id}` - Update stage

### Requirements
- `GET /api/projects/{id}/requirements` - List requirements
- `POST /api/projects/{id}/requirements` - Create requirement
- `PUT /api/projects/{id}/requirements/{req_id}` - Update requirement

### Integration
- `GET /api/cameo/models` - Get SysML models
- `GET /api/doors/requirements` - Get DOORS requirements
- `POST /api/doors/requirements/sync` - Sync requirements

## 🚀 Deployment

### Docker Deployment

1. **Build images**:
   ```bash
   docker-compose build
   ```

2. **Run services**:
   ```bash
   docker-compose up -d
   ```

### Production Setup

1. **Configure reverse proxy** (nginx):
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
       }
       
       location /api {
           proxy_pass http://localhost:8000;
       }
       
       location /ws {
           proxy_pass http://localhost:8000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
       }
   }
   ```

2. **Set up SSL certificates**
3. **Configure database and Redis**
4. **Set up monitoring and logging**

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by Palantir Foundry's design aesthetic
- Built with modern web technologies for optimal developer experience
- Designed for real-world MBSE workflows and traceability requirements

## 📞 Support

For questions and support:
- Create an issue on GitHub
- Check the API documentation at `/docs`
- Review the code examples in the repository

---

**Digital Testbed** - Bringing Model-Based Systems Engineering to the modern web with style and functionality. #   - S i m T e s t b e d  
 