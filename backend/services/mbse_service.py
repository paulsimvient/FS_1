import asyncio
import logging
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

from ..models.mbse import (
    Project, VModelStage, Requirement, Component, TestCase, 
    Artifact, TestResult, TraceabilityMatrix
)

logger = logging.getLogger(__name__)

class DigitalTestbedService:
    def __init__(self):
        self.projects: Dict[str, Project] = {}
        self.initialized = False

    async def initialize(self):
        """Initialize the service with mock data"""
        if self.initialized:
            return
        
        # Create mock project data
        mock_project = self._create_mock_project()
        self.projects[mock_project.id] = mock_project
        
        self.initialized = True
        logger.info("Digital Testbed Service initialized with mock data")

    async def cleanup(self):
        """Cleanup resources"""
        self.projects.clear()
        self.initialized = False
        logger.info("Digital Testbed Service cleaned up")

    async def health_check(self) -> Dict[str, Any]:
        """Health check for the service"""
        return {
            "status": "healthy",
            "initialized": self.initialized,
            "project_count": len(self.projects)
        }

    async def get_projects(self) -> List[Project]:
        """Get all projects"""
        return list(self.projects.values())

    async def get_project(self, project_id: str) -> Optional[Project]:
        """Get a specific project by ID"""
        return self.projects.get(project_id)

    async def create_project(self, project: Project) -> Project:
        """Create a new project"""
        if not project.id:
            project.id = str(uuid.uuid4())
        self.projects[project.id] = project
        return project

    async def get_v_model_stages(self, project_id: str) -> List[VModelStage]:
        """Get V-Model stages for a project"""
        project = await self.get_project(project_id)
        if not project:
            return []
        return project.v_model_stages

    async def update_v_model_stage(self, project_id: str, stage_id: str, stage: VModelStage) -> Optional[VModelStage]:
        """Update a V-Model stage"""
        project = await self.get_project(project_id)
        if not project:
            return None
        
        for i, existing_stage in enumerate(project.v_model_stages):
            if existing_stage.id == stage_id:
                project.v_model_stages[i] = stage
                return stage
        return None

    async def get_requirements(self, project_id: str) -> List[Requirement]:
        """Get requirements for a project"""
        project = await self.get_project(project_id)
        if not project:
            return []
        return project.requirements

    async def get_requirement(self, project_id: str, requirement_id: str) -> Optional[Requirement]:
        """Get a specific requirement"""
        project = await self.get_project(project_id)
        if not project:
            return None
        
        for req in project.requirements:
            if req.id == requirement_id:
                return req
        return None

    async def create_requirement(self, project_id: str, requirement: Requirement) -> Requirement:
        """Create a new requirement"""
        project = await self.get_project(project_id)
        if not project:
            raise ValueError(f"Project {project_id} not found")
        
        if not requirement.id:
            requirement.id = f"REQ-{str(uuid.uuid4())[:8].upper()}"
        
        requirement.created = datetime.utcnow()
        requirement.modified = datetime.utcnow()
        
        project.requirements.append(requirement)
        return requirement

    async def get_components(self, project_id: str) -> List[Component]:
        """Get components for a project"""
        project = await self.get_project(project_id)
        if not project:
            return []
        return project.components

    async def get_component(self, project_id: str, component_id: str) -> Optional[Component]:
        """Get a specific component"""
        project = await self.get_project(project_id)
        if not project:
            return None
        
        for comp in project.components:
            if comp.id == component_id:
                return comp
        return None

    async def get_test_cases(self, project_id: str) -> List[TestCase]:
        """Get test cases for a project"""
        project = await self.get_project(project_id)
        if not project:
            return []
        return project.test_cases

    async def run_test_case(self, project_id: str, test_id: str) -> Optional[TestResult]:
        """Run a test case"""
        project = await self.get_project(project_id)
        if not project:
            return None
        
        # Find the test case
        test_case = None
        for test in project.test_cases:
            if test.id == test_id:
                test_case = test
                break
        
        if not test_case:
            return None
        
        # Simulate test execution
        test_case.status = "running"
        
        # Simulate test result
        result = TestResult(
            id=str(uuid.uuid4()),
            test_case_id=test_id,
            status="passed",  # Simulate success
            timestamp=datetime.utcnow(),
            duration=1500,  # 1.5 seconds
            details="Test executed successfully",
            artifacts=[]
        )
        
        if not test_case.results:
            test_case.results = []
        test_case.results.append(result)
        test_case.status = "passed"
        
        return result

    async def get_traceability_matrix(self, project_id: str) -> List[TraceabilityMatrix]:
        """Get traceability matrix for a project"""
        project = await self.get_project(project_id)
        if not project:
            return []
        
        matrix = []
        for req in project.requirements:
            # Calculate coverage
            related_tests = [t for t in project.test_cases if req.id in t.requirements]
            passed_tests = [t for t in related_tests if t.status == "passed"]
            
            coverage = 0
            if related_tests:
                coverage = (len(passed_tests) / len(related_tests)) * 100
            
            status = "missing"
            if coverage == 100:
                status = "complete"
            elif coverage > 0:
                status = "partial"
            
            matrix.append(TraceabilityMatrix(
                requirement_id=req.id,
                components=req.traceability.components,
                tests=[t.id for t in related_tests],
                coverage=coverage,
                status=status
            ))
        
        return matrix

    async def update_stage_status(self, stage_id: str, status: str, progress: float):
        """Update stage status and progress"""
        for project in self.projects.values():
            for stage in project.v_model_stages:
                if stage.id == stage_id:
                    stage.status = status
                    stage.progress = progress
                    return

    async def update_requirement_status(self, requirement_id: str, status: str):
        """Update requirement status"""
        for project in self.projects.values():
            for req in project.requirements:
                if req.id == requirement_id:
                    req.status = status
                    req.modified = datetime.utcnow()
                    return

    def _create_mock_project(self) -> Project:
        """Create XM-30 test project data with focused sensor suite"""
        from ..models.mbse import (
            VModelPhase, StageStatus, RequirementType, RequirementPriority,
            RequirementStatus, ComponentStatus, TestType, TestStatus,
            ArtifactType, ProjectStatus, Position, Traceability
        )
        
        # Create XM-30 specific V-Model stages
        stages = [
            VModelStage(
                id="system-requirements",
                name="System Requirements",
                description="Define system requirements for XM-30 sensor integration",
                phase=VModelPhase.DECOMPOSITION,
                position=Position(x=100, y=50),
                status=StageStatus.COMPLETED,
                progress=100,
                requirements=["REQ-SENSOR-001", "REQ-SENSOR-002", "REQ-SENSOR-003", "REQ-SENSOR-004", "REQ-SENSOR-005"],
                artifacts=[
                    Artifact(
                        id="art-lidar-spec",
                        name="Lidar System Specification",
                        type=ArtifactType.DOCUMENT,
                        url="/artifacts/lidar-spec.pdf",
                        description="Technical specification for XM-30 Lidar sensor system",
                        created=datetime(2024, 1, 15),
                        modified=datetime(2024, 1, 20),
                        size=2048576,
                        format="PDF",
                        metadata={"author": "ATEC Test Directorate", "version": "1.0"}
                    ),
                    Artifact(
                        id="art-camera-spec",
                        name="Camera System Specification",
                        type=ArtifactType.DOCUMENT,
                        url="/artifacts/camera-spec.pdf",
                        description="Technical specification for XM-30 EO/IR camera suite",
                        created=datetime(2024, 1, 15),
                        modified=datetime(2024, 1, 20),
                        size=3145728,
                        format="PDF",
                        metadata={"author": "ATEC Test Directorate", "version": "1.0"}
                    ),
                    Artifact(
                        id="art-radar-spec",
                        name="Radar System Specification",
                        type=ArtifactType.DOCUMENT,
                        url="/artifacts/radar-spec.pdf",
                        description="Technical specification for XM-30 radar system",
                        created=datetime(2024, 1, 15),
                        modified=datetime(2024, 1, 20),
                        size=2097152,
                        format="PDF",
                        metadata={"author": "ATEC Test Directorate", "version": "1.0"}
                    ),
                    Artifact(
                        id="art-gps-spec",
                        name="GPS System Specification",
                        type=ArtifactType.DOCUMENT,
                        url="/artifacts/gps-spec.pdf",
                        description="Technical specification for XM-30 GPS system",
                        created=datetime(2024, 1, 15),
                        modified=datetime(2024, 1, 20),
                        size=1048576,
                        format="PDF",
                        metadata={"author": "ATEC Test Directorate", "version": "1.0"}
                    ),
                    Artifact(
                        id="art-imu-spec",
                        name="IMU System Specification",
                        type=ArtifactType.DOCUMENT,
                        url="/artifacts/imu-spec.pdf",
                        description="Technical specification for XM-30 IMU system",
                        created=datetime(2024, 1, 15),
                        modified=datetime(2024, 1, 20),
                        size=1048576,
                        format="PDF",
                        metadata={"author": "ATEC Test Directorate", "version": "1.0"}
                    )
                ],
                dependencies=[],
                color="#3b82f6"
            ),
            VModelStage(
                id="system-design",
                name="System Design",
                description="Design sensor integration architecture and interfaces",
                phase=VModelPhase.DECOMPOSITION,
                position=Position(x=100, y=150),
                status=StageStatus.IN_PROGRESS,
                progress=75,
                requirements=[],
                artifacts=[
                    Artifact(
                        id="art-sensor-arch",
                        name="Sensor Integration Architecture",
                        type=ArtifactType.SYSMML,
                        url="/artifacts/xm30-sensors-bdd.sysml",
                        description="SysML Block Definition Diagram for XM-30 sensor suite",
                        created=datetime(2024, 1, 25),
                        modified=datetime(2024, 2, 1),
                        size=1048576,
                        format="SysML",
                        metadata={"tool": "Cameo", "version": "1.0", "diagramType": "BDD"}
                    )
                ],
                dependencies=["system-requirements"],
                color="#f59e0b"
            ),
            VModelStage(
                id="system-integration",
                name="System Integration",
                description="Integrate sensor systems and perform initial testing",
                phase=VModelPhase.INTEGRATION,
                position=Position(x=300, y=150),
                status=StageStatus.NOT_STARTED,
                progress=0,
                requirements=[],
                artifacts=[],
                dependencies=["system-design"],
                color="#10b981"
            ),
            VModelStage(
                id="system-verification",
                name="System Verification",
                description="Verify sensor system performance and validate requirements",
                phase=VModelPhase.INTEGRATION,
                position=Position(x=300, y=50),
                status=StageStatus.NOT_STARTED,
                progress=0,
                requirements=[],
                artifacts=[],
                dependencies=["system-integration"],
                color="#6b7280"
            ),
            VModelStage(
                id="system-validation",
                name="System Validation",
                description="Validate complete sensor suite in operational environment",
                phase=VModelPhase.INTEGRATION,
                position=Position(x=500, y=50),
                status=StageStatus.NOT_STARTED,
                progress=0,
                requirements=[],
                artifacts=[],
                dependencies=["system-verification"],
                color="#6b7280"
            )
        ]

        # Create XM-30 sensor requirements
        requirements = [
            Requirement(
                id="REQ-SENSOR-001",
                title="360° Lidar Sensor Coverage",
                description="High-resolution Lidar system providing 360-degree coverage for obstacle detection and terrain mapping",
                type=RequirementType.FUNCTIONAL,
                priority=RequirementPriority.CRITICAL,
                status=RequirementStatus.APPROVED,
                source="XM-30 Sensor Requirements",
                owner="ATEC Test Directorate",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    parent=[],
                    children=["SYS-LIDAR-001"],
                    components=["COMP-LIDAR-001"],
                    tests=["TEST-LIDAR-001"]
                ),
                tags=["lidar", "sensors", "detection"]
            ),
            Requirement(
                id="REQ-SENSOR-002",
                title="Multi-Spectral Camera System",
                description="EO/IR camera suite with day/night capability for target identification and situational awareness",
                type=RequirementType.FUNCTIONAL,
                priority=RequirementPriority.CRITICAL,
                status=RequirementStatus.APPROVED,
                source="XM-30 Sensor Requirements",
                owner="ATEC Test Directorate",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    parent=[],
                    children=["SYS-CAMERA-001"],
                    components=["COMP-CAMERA-001"],
                    tests=["TEST-CAMERA-001"]
                ),
                tags=["camera", "eo-ir", "targeting"]
            ),
            Requirement(
                id="REQ-SENSOR-003",
                title="Advanced Radar System",
                description="Multi-mode radar for threat detection, tracking, and classification in all weather conditions",
                type=RequirementType.FUNCTIONAL,
                priority=RequirementPriority.CRITICAL,
                status=RequirementStatus.APPROVED,
                source="XM-30 Sensor Requirements",
                owner="ATEC Test Directorate",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    parent=[],
                    children=["SYS-RADAR-001"],
                    components=["COMP-RADAR-001"],
                    tests=["TEST-RADAR-001"]
                ),
                tags=["radar", "threat-detection", "tracking"]
            ),
            Requirement(
                id="REQ-SENSOR-004",
                title="Precision GPS Navigation",
                description="Military-grade GPS with enhanced accuracy for precise navigation and positioning",
                type=RequirementType.FUNCTIONAL,
                priority=RequirementPriority.HIGH,
                status=RequirementStatus.APPROVED,
                source="XM-30 Sensor Requirements",
                owner="ATEC Test Directorate",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    parent=[],
                    children=["SYS-GPS-001"],
                    components=["COMP-GPS-001"],
                    tests=["TEST-GPS-001"]
                ),
                tags=["gps", "navigation", "positioning"]
            ),
            Requirement(
                id="REQ-SENSOR-005",
                title="Inertial Measurement Unit",
                description="High-accuracy IMU for vehicle orientation, motion tracking, and sensor stabilization",
                type=RequirementType.FUNCTIONAL,
                priority=RequirementPriority.HIGH,
                status=RequirementStatus.APPROVED,
                source="XM-30 Sensor Requirements",
                owner="ATEC Test Directorate",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    parent=[],
                    children=["SYS-IMU-001"],
                    components=["COMP-IMU-001"],
                    tests=["TEST-IMU-001"]
                ),
                tags=["imu", "orientation", "stabilization"]
            )
        ]

        # Create XM-30 sensor components
        components = [
            Component(
                id="COMP-LIDAR-001",
                name="XM30_Lidar_System",
                type="sensor",
                description="360-degree Lidar sensor with 100m range and 0.1° angular resolution",
                status=ComponentStatus.TESTING,
                requirements=["REQ-SENSOR-001"],
                artifacts=["ART-LIDAR-001", "ART-LIDAR-002"],
                children=["COMP-LIDAR-001A", "COMP-LIDAR-001B"],
                parent=None
            ),
            Component(
                id="COMP-CAMERA-001",
                name="XM30_Camera_Suite",
                type="sensor",
                description="Multi-spectral EO/IR camera array with 4K resolution and thermal imaging",
                status=ComponentStatus.TESTING,
                requirements=["REQ-SENSOR-002"],
                artifacts=["ART-CAMERA-001", "ART-CAMERA-002"],
                children=["COMP-CAMERA-001A", "COMP-CAMERA-001B"],
                parent=None
            ),
            Component(
                id="COMP-RADAR-001",
                name="XM30_Radar_System",
                type="sensor",
                description="Multi-mode radar with threat detection and tracking capabilities",
                status=ComponentStatus.TESTING,
                requirements=["REQ-SENSOR-003"],
                artifacts=["ART-RADAR-001", "ART-RADAR-002"],
                children=["COMP-RADAR-001A", "COMP-RADAR-001B"],
                parent=None
            ),
            Component(
                id="COMP-GPS-001",
                name="XM30_GPS_System",
                type="sensor",
                description="Military-grade GPS with enhanced accuracy and anti-jamming capabilities",
                status=ComponentStatus.TESTING,
                requirements=["REQ-SENSOR-004"],
                artifacts=["ART-GPS-001"],
                children=[],
                parent=None
            ),
            Component(
                id="COMP-IMU-001",
                name="XM30_IMU_System",
                type="sensor",
                description="High-accuracy inertial measurement unit for vehicle orientation and motion",
                status=ComponentStatus.TESTING,
                requirements=["REQ-SENSOR-005"],
                artifacts=["ART-IMU-001"],
                children=[],
                parent=None
            )
        ]

        # Create XM-30 sensor test cases
        test_cases = [
            TestCase(
                id="TEST-LIDAR-001",
                name="Lidar Range and Accuracy Test",
                description="Test Lidar system range, accuracy, and 360-degree coverage",
                type=TestType.SYSTEM,
                status=TestStatus.RUNNING,
                requirements=["REQ-SENSOR-001"],
                components=["COMP-LIDAR-001"],
                artifacts=["ART-LIDAR-TEST-001"],
                priority="high",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    requirementId="REQ-SENSOR-001",
                    componentId="COMP-LIDAR-001",
                    sysmlElementId="lidar-subsystem",
                    diagramId="xm30-sensors-bdd"
                )
            ),
            TestCase(
                id="TEST-CAMERA-001",
                name="Camera Resolution and Detection Test",
                description="Test EO/IR camera resolution, target detection, and day/night performance",
                type=TestType.SYSTEM,
                status=TestStatus.RUNNING,
                requirements=["REQ-SENSOR-002"],
                components=["COMP-CAMERA-001"],
                artifacts=["ART-CAMERA-TEST-001"],
                priority="high",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    requirementId="REQ-SENSOR-002",
                    componentId="COMP-CAMERA-001",
                    sysmlElementId="camera-subsystem",
                    diagramId="xm30-sensors-bdd"
                )
            ),
            TestCase(
                id="TEST-RADAR-001",
                name="Radar Detection and Tracking Test",
                description="Test radar threat detection, tracking accuracy, and classification",
                type=TestType.SYSTEM,
                status=TestStatus.RUNNING,
                requirements=["REQ-SENSOR-003"],
                components=["COMP-RADAR-001"],
                artifacts=["ART-RADAR-TEST-001"],
                priority="high",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    requirementId="REQ-SENSOR-003",
                    componentId="COMP-RADAR-001",
                    sysmlElementId="radar-subsystem",
                    diagramId="xm30-sensors-bdd"
                )
            ),
            TestCase(
                id="TEST-GPS-001",
                name="GPS Accuracy and Anti-Jamming Test",
                description="Test GPS positioning accuracy and anti-jamming capabilities",
                type=TestType.SYSTEM,
                status=TestStatus.RUNNING,
                requirements=["REQ-SENSOR-004"],
                components=["COMP-GPS-001"],
                artifacts=["ART-GPS-TEST-001"],
                priority="medium",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    requirementId="REQ-SENSOR-004",
                    componentId="COMP-GPS-001",
                    sysmlElementId="gps-subsystem",
                    diagramId="xm30-sensors-bdd"
                )
            ),
            TestCase(
                id="TEST-IMU-001",
                name="IMU Orientation and Motion Test",
                description="Test IMU accuracy for vehicle orientation and motion tracking",
                type=TestType.SYSTEM,
                status=TestStatus.RUNNING,
                requirements=["REQ-SENSOR-005"],
                components=["COMP-IMU-001"],
                artifacts=["ART-IMU-TEST-001"],
                priority="medium",
                created=datetime(2024, 1, 15, 10, 0, 0),
                modified=datetime(2024, 1, 20, 14, 30, 0),
                traceability=Traceability(
                    requirementId="REQ-SENSOR-005",
                    componentId="COMP-IMU-001",
                    sysmlElementId="imu-subsystem",
                    diagramId="xm30-sensors-bdd"
                )
            )
        ]

        return Project(
            id="xm30-test-project",
            name="XM-30 Sensor Integration Test",
            description="Comprehensive testing and validation of XM-30 combat vehicle sensor suite including Lidar, EO/IR cameras, radar, GPS, and IMU systems",
            status=ProjectStatus.ACTIVE,
            start_date=datetime(2024, 1, 15, 10, 0, 0),
            stakeholders=[
                "Army Test and Evaluation Command",
                "Program Executive Office Ground Combat Systems",
                "Army Futures Command",
                "Defense Advanced Research Projects Agency"
            ],
            requirements=requirements,
            components=components,
            test_cases=test_cases,
            v_model_stages=stages
        ) 