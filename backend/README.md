# Digital Testbed Backend API

A FastAPI-based backend for the Digital Testbed application with MBSE (Model-Based Systems Engineering) support.

## Features

- **FastAPI** with automatic API documentation
- **SQLAlchemy** with PostgreSQL support
- **WebSocket** support for real-time updates
- **MBSE Integration** with Cameo and DOORS
- **Test Case Management** with `/test-case` and `/results` endpoints
- **V-Model Support** for systems engineering workflows

## Setup

### Prerequisites

- Python 3.8+
- PostgreSQL (or SQLite for development)
- Redis (optional, for caching)

### Installation

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Set up environment variables:
```bash
# Create .env file with your configuration
DATABASE_URL=postgresql://username:password@localhost/digital_testbed
API_HOST=0.0.0.0
API_PORT=8080
```

4. Initialize the database:
```bash
python -c "from models.database import create_tables; create_tables()"
```

### Running the Application

```bash
# Using the run script
python run.py

# Or directly with uvicorn
uvicorn main:app --host 0.0.0.0 --port 8080 --reload
```

## API Endpoints

### Test Case Management

- `POST /test-case` - Create a new test case
- `GET /test-case/{test_case_id}` - Get a specific test case
- `GET /test-case` - List all test cases (with optional filtering)

### Test Results

- `POST /results` - Create a new test result
- `GET /results/{test_case_id}` - Get all results for a test case
- `GET /results` - List all test results (with optional filtering)

### Projects

- `GET /api/projects` - List all projects
- `GET /api/projects/{project_id}` - Get a specific project
- `POST /api/projects` - Create a new project

### V-Model

- `GET /api/projects/{project_id}/v-model` - Get V-Model stages
- `PUT /api/projects/{project_id}/v-model/{stage_id}` - Update V-Model stage

### Requirements

- `GET /api/projects/{project_id}/requirements` - List requirements
- `GET /api/projects/{project_id}/requirements/{requirement_id}` - Get requirement
- `POST /api/projects/{project_id}/requirements` - Create requirement

### Components

- `GET /api/projects/{project_id}/components` - List components
- `GET /api/projects/{project_id}/components/{component_id}` - Get component

### Integration

- `GET /api/cameo/models` - Get Cameo SysML models
- `GET /api/doors/requirements` - Get DOORS requirements
- `POST /api/doors/requirements/sync` - Sync DOORS requirements

### WebSocket

- `WS /ws` - WebSocket endpoint for real-time updates

## Database Schema

The application uses SQLAlchemy with the following main tables:

- `projects` - Project information
- `requirements` - System requirements
- `components` - System components
- `test_cases` - Test case definitions
- `test_results` - Test execution results
- `v_model_stages` - V-Model stage information

## Development

### Adding New Endpoints

1. Define Pydantic models in `models/mbse.py`
2. Create SQLAlchemy models in `models/database.py` if needed
3. Add endpoints in `main.py`
4. Update this README with new endpoint documentation

### Database Migrations

The application uses SQLAlchemy's `create_all()` for simplicity. For production, consider using Alembic for migrations.

## Configuration

Key configuration options in `config.py`:

- `DATABASE_URL` - Database connection string
- `API_HOST` - API server host
- `API_PORT` - API server port
- `CORS_ORIGINS` - Allowed CORS origins
- `LOG_LEVEL` - Logging level

## Health Check

- `GET /api/health` - Check API and service health 