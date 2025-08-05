import pytest
import asyncio
from datetime import datetime
from backend.services.mbse_service import DigitalTestbedService
from backend.models.mbse import TestCase, TestResult, TestType, TestStatus, TestResultStatus


class TestDigitalTestbedService:
    @pytest.fixture
    async def service(self):
        """Create a test instance of the service"""
        return DigitalTestbedService()
    
    @pytest.fixture
    async def mock_project_id(self):
        """Return the mock project ID"""
        return "xm30-project"
    
    @pytest.mark.asyncio
    async def test_get_project(self, service, mock_project_id):
        """Test retrieving a project"""
        project = await service.get_project(mock_project_id)
        assert project is not None
        assert project.id == mock_project_id
        assert project.name == "XM30 Mechanized Infantry Combat Vehicle"
        assert project.status == "active"
    
    @pytest.mark.asyncio
    async def test_get_test_cases(self, service, mock_project_id):
        """Test retrieving test cases for a project"""
        test_cases = await service.get_test_cases(mock_project_id)
        assert len(test_cases) > 0
        
        # Check that we have the expected test cases
        test_ids = [tc.id for tc in test_cases]
        assert "TEST-001" in test_ids
        assert "TEST-002" in test_ids
        assert "TEST-003" in test_ids
        
        # Check test case structure
        test_case = test_cases[0]
        assert hasattr(test_case, 'id')
        assert hasattr(test_case, 'name')
        assert hasattr(test_case, 'description')
        assert hasattr(test_case, 'type')
        assert hasattr(test_case, 'status')
    
    @pytest.mark.asyncio
    async def test_run_test_case_success(self, service, mock_project_id):
        """Test running a test case successfully"""
        test_id = "TEST-001"
        result = await service.run_test_case(mock_project_id, test_id)
        
        assert result is not None
        assert result.test_case_id == test_id
        assert result.status == TestResultStatus.PASSED
        assert result.duration > 0
        assert result.details == "Test executed successfully"
        assert isinstance(result.timestamp, datetime)
    
    @pytest.mark.asyncio
    async def test_run_test_case_not_found(self, service, mock_project_id):
        """Test running a non-existent test case"""
        result = await service.run_test_case(mock_project_id, "NON-EXISTENT-TEST")
        assert result is None
    
    @pytest.mark.asyncio
    async def test_run_test_case_invalid_project(self, service):
        """Test running a test case with invalid project ID"""
        result = await service.run_test_case("invalid-project", "TEST-001")
        assert result is None
    
    @pytest.mark.asyncio
    async def test_get_requirements(self, service, mock_project_id):
        """Test retrieving requirements for a project"""
        requirements = await service.get_requirements(mock_project_id)
        assert len(requirements) > 0
        
        # Check requirement structure
        req = requirements[0]
        assert hasattr(req, 'id')
        assert hasattr(req, 'name')
        assert hasattr(req, 'description')
        assert hasattr(req, 'type')
        assert hasattr(req, 'priority')
        assert hasattr(req, 'status')
    
    @pytest.mark.asyncio
    async def test_get_components(self, service, mock_project_id):
        """Test retrieving components for a project"""
        components = await service.get_components(mock_project_id)
        assert len(components) > 0
        
        # Check component structure
        comp = components[0]
        assert hasattr(comp, 'id')
        assert hasattr(comp, 'name')
        assert hasattr(comp, 'description')
        assert hasattr(comp, 'type')
        assert hasattr(comp, 'status')
    
    @pytest.mark.asyncio
    async def test_get_v_model_stages(self, service, mock_project_id):
        """Test retrieving V-Model stages for a project"""
        stages = await service.get_v_model_stages(mock_project_id)
        assert len(stages) > 0
        
        # Check stage structure
        stage = stages[0]
        assert hasattr(stage, 'id')
        assert hasattr(stage, 'name')
        assert hasattr(stage, 'description')
        assert hasattr(stage, 'phase')
        assert hasattr(stage, 'status')
        assert hasattr(stage, 'progress')
    
    @pytest.mark.asyncio
    async def test_get_requirement_traceability(self, service, mock_project_id):
        """Test retrieving requirement traceability"""
        requirements = await service.get_requirements(mock_project_id)
        if requirements:
            req_id = requirements[0].id
            traceability = await service.get_requirement_traceability(mock_project_id, req_id)
            assert traceability is not None
            assert hasattr(traceability, 'requirement_id')
            assert hasattr(traceability, 'components')
            assert hasattr(traceability, 'test_cases')
    
    @pytest.mark.asyncio
    async def test_get_component(self, service, mock_project_id):
        """Test retrieving a specific component"""
        components = await service.get_components(mock_project_id)
        if components:
            comp_id = components[0].id
            component = await service.get_component(mock_project_id, comp_id)
            assert component is not None
            assert component.id == comp_id
    
    @pytest.mark.asyncio
    async def test_get_component_not_found(self, service, mock_project_id):
        """Test retrieving a non-existent component"""
        component = await service.get_component(mock_project_id, "NON-EXISTENT-COMP")
        assert component is None


class TestTestCaseModel:
    """Test the TestCase model"""
    
    def test_test_case_creation(self):
        """Test creating a TestCase instance"""
        test_case = TestCase(
            id="TEST-001",
            name="Test Case 1",
            description="A test case",
            type=TestType.SYSTEM,
            status=TestStatus.READY,
            requirements=["REQ-001"],
            components=["COMP-001"],
            artifacts=["ART-001"]
        )
        
        assert test_case.id == "TEST-001"
        assert test_case.name == "Test Case 1"
        assert test_case.type == TestType.SYSTEM
        assert test_case.status == TestStatus.READY
        assert len(test_case.requirements) == 1
        assert len(test_case.components) == 1
        assert len(test_case.artifacts) == 1
    
    def test_test_case_defaults(self):
        """Test TestCase with default values"""
        test_case = TestCase(
            id="TEST-002",
            name="Test Case 2",
            description="Another test case",
            type=TestType.UNIT,
            status=TestStatus.DRAFT
        )
        
        assert test_case.requirements == []
        assert test_case.components == []
        assert test_case.artifacts == []
        assert test_case.results is None


class TestTestResultModel:
    """Test the TestResult model"""
    
    def test_test_result_creation(self):
        """Test creating a TestResult instance"""
        timestamp = datetime.utcnow()
        result = TestResult(
            id="RESULT-001",
            test_case_id="TEST-001",
            status=TestResultStatus.PASSED,
            timestamp=timestamp,
            duration=1500,
            details="Test passed successfully",
            artifacts=["LOG-001", "REPORT-001"]
        )
        
        assert result.id == "RESULT-001"
        assert result.test_case_id == "TEST-001"
        assert result.status == TestResultStatus.PASSED
        assert result.timestamp == timestamp
        assert result.duration == 1500
        assert result.details == "Test passed successfully"
        assert len(result.artifacts) == 2
    
    def test_test_result_defaults(self):
        """Test TestResult with default values"""
        timestamp = datetime.utcnow()
        result = TestResult(
            id="RESULT-002",
            test_case_id="TEST-002",
            status=TestResultStatus.FAILED,
            timestamp=timestamp,
            duration=2000,
            details="Test failed"
        )
        
        assert result.artifacts == [] 