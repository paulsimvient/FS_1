import pytest
import json
from fastapi.testclient import TestClient
from backend.main import app


class TestAPIEndpoints:
    @pytest.fixture
    def client(self):
        """Create a test client"""
        return TestClient(app)
    
    @pytest.fixture
    def mock_project_id(self):
        """Return the mock project ID"""
        return "xm30-project"
    
    def test_get_test_cases(self, client, mock_project_id):
        """Test GET /api/projects/{project_id}/test-cases"""
        response = client.get(f"/api/projects/{mock_project_id}/test-cases")
        assert response.status_code == 200
        
        test_cases = response.json()
        assert isinstance(test_cases, list)
        assert len(test_cases) > 0
        
        # Check test case structure
        test_case = test_cases[0]
        assert "id" in test_case
        assert "name" in test_case
        assert "description" in test_case
        assert "type" in test_case
        assert "status" in test_cases[0]
    
    def test_get_test_cases_invalid_project(self, client):
        """Test GET /api/projects/{project_id}/test-cases with invalid project"""
        response = client.get("/api/projects/invalid-project/test-cases")
        assert response.status_code == 200
        assert response.json() == []
    
    def test_run_test_case(self, client, mock_project_id):
        """Test POST /api/projects/{project_id}/test-cases/{test_id}/run"""
        test_id = "TEST-001"
        response = client.post(f"/api/projects/{mock_project_id}/test-cases/{test_id}/run")
        assert response.status_code == 200
        
        result = response.json()
        assert "id" in result
        assert result["test_case_id"] == test_id
        assert "status" in result
        assert "timestamp" in result
        assert "duration" in result
        assert "details" in result
    
    def test_run_test_case_not_found(self, client, mock_project_id):
        """Test running a non-existent test case"""
        response = client.post(f"/api/projects/{mock_project_id}/test-cases/NON-EXISTENT/run")
        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()
    
    def test_get_project(self, client, mock_project_id):
        """Test GET /api/projects/{project_id}"""
        response = client.get(f"/api/projects/{mock_project_id}")
        assert response.status_code == 200
        
        project = response.json()
        assert project["id"] == mock_project_id
        assert "name" in project
        assert "description" in project
        assert "status" in project
        assert "requirements" in project
        assert "components" in project
        assert "test_cases" in project
        assert "v_model_stages" in project
    
    def test_get_project_not_found(self, client):
        """Test GET /api/projects/{project_id} with invalid project"""
        response = client.get("/api/projects/invalid-project")
        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()
    
    def test_get_requirements(self, client, mock_project_id):
        """Test GET /api/projects/{project_id}/requirements"""
        response = client.get(f"/api/projects/{mock_project_id}/requirements")
        assert response.status_code == 200
        
        requirements = response.json()
        assert isinstance(requirements, list)
        assert len(requirements) > 0
        
        req = requirements[0]
        assert "id" in req
        assert "name" in req
        assert "description" in req
        assert "type" in req
        assert "priority" in req
        assert "status" in req
    
    def test_get_components(self, client, mock_project_id):
        """Test GET /api/projects/{project_id}/components"""
        response = client.get(f"/api/projects/{mock_project_id}/components")
        assert response.status_code == 200
        
        components = response.json()
        assert isinstance(components, list)
        assert len(components) > 0
        
        comp = components[0]
        assert "id" in comp
        assert "name" in comp
        assert "description" in comp
        assert "type" in comp
        assert "status" in comp
    
    def test_get_v_model_stages(self, client, mock_project_id):
        """Test GET /api/projects/{project_id}/v-model-stages"""
        response = client.get(f"/api/projects/{mock_project_id}/v-model-stages")
        assert response.status_code == 200
        
        stages = response.json()
        assert isinstance(stages, list)
        assert len(stages) > 0
        
        stage = stages[0]
        assert "id" in stage
        assert "name" in stage
        assert "description" in stage
        assert "phase" in stage
        assert "status" in stage
        assert "progress" in stage
    
    def test_get_requirement_traceability(self, client, mock_project_id):
        """Test GET /api/projects/{project_id}/requirements/{req_id}/traceability"""
        # First get a requirement ID
        req_response = client.get(f"/api/projects/{mock_project_id}/requirements")
        assert req_response.status_code == 200
        requirements = req_response.json()
        
        if requirements:
            req_id = requirements[0]["id"]
            response = client.get(f"/api/projects/{mock_project_id}/requirements/{req_id}/traceability")
            assert response.status_code == 200
            
            traceability = response.json()
            assert "requirement_id" in traceability
            assert "components" in traceability
            assert "test_cases" in traceability
    
    def test_create_test_case(self, client):
        """Test POST /test-case"""
        test_case_data = {
            "id": "TEST-NEW-001",
            "name": "New Test Case",
            "description": "A new test case for testing",
            "type": "system",
            "status": "draft",
            "requirements": ["REQ-001"],
            "components": ["COMP-001"],
            "artifacts": []
        }
        
        response = client.post("/test-case", json=test_case_data)
        assert response.status_code == 200
        
        result = response.json()
        assert "message" in result
        assert result["test_case_id"] == "TEST-NEW-001"
    
    def test_get_test_case(self, client):
        """Test GET /test-case/{test_case_id}"""
        # First create a test case
        test_case_data = {
            "id": "TEST-GET-001",
            "name": "Get Test Case",
            "description": "Test case for retrieval",
            "type": "unit",
            "status": "ready",
            "requirements": [],
            "components": [],
            "artifacts": []
        }
        
        client.post("/test-case", json=test_case_data)
        
        # Now retrieve it
        response = client.get("/test-case/TEST-GET-001")
        assert response.status_code == 200
        
        test_case = response.json()
        assert test_case["id"] == "TEST-GET-001"
        assert test_case["name"] == "Get Test Case"
        assert test_case["type"] == "unit"
        assert test_case["status"] == "ready"
    
    def test_get_test_case_not_found(self, client):
        """Test GET /test-case/{test_case_id} with non-existent ID"""
        response = client.get("/test-case/NON-EXISTENT")
        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()
    
    def test_list_test_cases(self, client):
        """Test GET /test-case with query parameters"""
        response = client.get("/test-case")
        assert response.status_code == 200
        
        test_cases = response.json()
        assert isinstance(test_cases, list)
    
    def test_list_test_cases_with_filter(self, client, mock_project_id):
        """Test GET /test-case with project filter"""
        response = client.get(f"/test-case?project_id={mock_project_id}")
        assert response.status_code == 200
        
        test_cases = response.json()
        assert isinstance(test_cases, list)
    
    def test_create_test_result(self, client):
        """Test POST /results"""
        result_data = {
            "test_case_id": "TEST-001",
            "status": "passed",
            "duration": 1500,
            "details": "Test passed successfully",
            "artifacts": ["log.txt", "report.pdf"]
        }
        
        response = client.post("/results", json=result_data)
        assert response.status_code == 200
        
        result = response.json()
        assert "message" in result
        assert "result_id" in result
    
    def test_get_test_results(self, client):
        """Test GET /results/{test_case_id}"""
        # First create a test result
        result_data = {
            "test_case_id": "TEST-RESULTS-001",
            "status": "passed",
            "duration": 2000,
            "details": "Test for results retrieval",
            "artifacts": []
        }
        
        client.post("/results", json=result_data)
        
        # Now retrieve results
        response = client.get("/results/TEST-RESULTS-001")
        assert response.status_code == 200
        
        results = response.json()
        assert isinstance(results, list)
        if results:
            result = results[0]
            assert "id" in result
            assert result["test_case_id"] == "TEST-RESULTS-001"
            assert "status" in result
            assert "timestamp" in result
            assert "duration" in result
            assert "details" in result
    
    def test_health_check(self, client):
        """Test GET /health"""
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "healthy"}


class TestWebSocketEndpoints:
    """Test WebSocket endpoints"""
    
    def test_websocket_connection(self, client):
        """Test WebSocket connection endpoint"""
        with client.websocket_connect("/ws") as websocket:
            # Test that we can connect
            assert websocket is not None
    
    def test_websocket_project_subscription(self, client):
        """Test WebSocket project subscription"""
        with client.websocket_connect("/ws") as websocket:
            # Subscribe to a project
            subscribe_message = {
                "type": "subscribe",
                "project_id": "xm30-project"
            }
            websocket.send_text(json.dumps(subscribe_message))
            
            # Should receive confirmation
            response = websocket.receive_text()
            response_data = json.loads(response)
            assert response_data["type"] == "subscription_confirmed"
            assert response_data["project_id"] == "xm30-project"


class TestErrorHandling:
    """Test error handling in API endpoints"""
    
    def test_invalid_json(self, client):
        """Test handling of invalid JSON"""
        response = client.post("/test-case", data="invalid json")
        assert response.status_code == 422
    
    def test_missing_required_fields(self, client):
        """Test handling of missing required fields"""
        test_case_data = {
            "name": "Incomplete Test Case"
            # Missing required fields like id, type, status
        }
        
        response = client.post("/test-case", json=test_case_data)
        assert response.status_code == 422
    
    def test_invalid_enum_values(self, client):
        """Test handling of invalid enum values"""
        test_case_data = {
            "id": "TEST-INVALID-001",
            "name": "Invalid Test Case",
            "description": "Test case with invalid enum values",
            "type": "invalid_type",  # Invalid enum value
            "status": "invalid_status",  # Invalid enum value
            "requirements": [],
            "components": [],
            "artifacts": []
        }
        
        response = client.post("/test-case", json=test_case_data)
        assert response.status_code == 422 