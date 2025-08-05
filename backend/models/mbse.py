from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class VModelPhase(str, Enum):
    DECOMPOSITION = "decomposition"
    INTEGRATION = "integration"

class StageStatus(str, Enum):
    NOT_STARTED = "not-started"
    IN_PROGRESS = "in-progress"
    COMPLETED = "completed"
    BLOCKED = "blocked"

class RequirementType(str, Enum):
    FUNCTIONAL = "functional"
    NON_FUNCTIONAL = "non-functional"
    INTERFACE = "interface"
    CONSTRAINT = "constraint"

class RequirementPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class RequirementStatus(str, Enum):
    DRAFT = "draft"
    REVIEW = "review"
    APPROVED = "approved"
    IMPLEMENTED = "implemented"
    VERIFIED = "verified"

class ComponentStatus(str, Enum):
    DESIGN = "design"
    DEVELOPMENT = "development"
    TESTING = "testing"
    DEPLOYED = "deployed"

class TestType(str, Enum):
    UNIT = "unit"
    INTEGRATION = "integration"
    SYSTEM = "system"
    ACCEPTANCE = "acceptance"

class TestStatus(str, Enum):
    DRAFT = "draft"
    READY = "ready"
    RUNNING = "running"
    PASSED = "passed"
    FAILED = "failed"
    BLOCKED = "blocked"

class TestResultStatus(str, Enum):
    PASSED = "passed"
    FAILED = "failed"
    BLOCKED = "blocked"

class ArtifactType(str, Enum):
    SYSMML = "sysml"
    USD = "usd"
    DOCUMENT = "document"
    TEST = "test"
    CODE = "code"
    DIAGRAM = "diagram"

class ProjectStatus(str, Enum):
    PLANNING = "planning"
    ACTIVE = "active"
    COMPLETED = "completed"
    ARCHIVED = "archived"

class Position(BaseModel):
    x: float
    y: float

class Traceability(BaseModel):
    parent: List[str] = Field(default_factory=list)
    children: List[str] = Field(default_factory=list)
    components: List[str] = Field(default_factory=list)
    tests: List[str] = Field(default_factory=list)

class Artifact(BaseModel):
    id: str
    name: str
    type: ArtifactType
    url: str
    description: str
    created: datetime
    modified: datetime
    size: int
    format: str
    metadata: Dict[str, Any] = Field(default_factory=dict)

class VModelStage(BaseModel):
    id: str
    name: str
    description: str
    phase: VModelPhase
    position: Position
    status: StageStatus
    progress: float = Field(ge=0, le=100)
    requirements: List[str] = Field(default_factory=list)
    artifacts: List[Artifact] = Field(default_factory=list)
    dependencies: List[str] = Field(default_factory=list)
    color: str = "#3b82f6"

class Requirement(BaseModel):
    id: str
    title: str
    description: str
    type: RequirementType
    priority: RequirementPriority
    status: RequirementStatus
    source: str
    owner: str
    created: datetime
    modified: datetime
    traceability: Traceability = Field(default_factory=Traceability)
    tags: List[str] = Field(default_factory=list)

class Component(BaseModel):
    id: str
    name: str
    type: str
    description: str
    status: ComponentStatus
    requirements: List[str] = Field(default_factory=list)
    artifacts: List[str] = Field(default_factory=list)
    parent: Optional[str] = None
    children: List[str] = Field(default_factory=list)

class TestResult(BaseModel):
    id: str
    test_case_id: str
    status: TestResultStatus
    timestamp: datetime
    duration: int  # milliseconds
    details: str
    artifacts: List[str] = Field(default_factory=list)

class TestCase(BaseModel):
    id: str
    name: str
    description: str
    type: TestType
    status: TestStatus
    requirements: List[str] = Field(default_factory=list)
    components: List[str] = Field(default_factory=list)
    artifacts: List[str] = Field(default_factory=list)
    results: Optional[List[TestResult]] = None

class TraceabilityMatrix(BaseModel):
    requirement_id: str
    components: List[str] = Field(default_factory=list)
    tests: List[str] = Field(default_factory=list)
    coverage: float = Field(ge=0, le=100)
    status: str  # complete, partial, missing

class Project(BaseModel):
    id: str
    name: str
    description: str
    status: ProjectStatus
    start_date: datetime
    end_date: Optional[datetime] = None
    stakeholders: List[str] = Field(default_factory=list)
    requirements: List[Requirement] = Field(default_factory=list)
    components: List[Component] = Field(default_factory=list)
    test_cases: List[TestCase] = Field(default_factory=list)
    v_model_stages: List[VModelStage] = Field(default_factory=list)

# Request/Response models for API endpoints
class CreateProjectRequest(BaseModel):
    name: str
    description: str
    stakeholders: List[str] = Field(default_factory=list)

class UpdateStageRequest(BaseModel):
    status: Optional[StageStatus] = None
    progress: Optional[float] = Field(None, ge=0, le=100)
    description: Optional[str] = None

class CreateRequirementRequest(BaseModel):
    title: str
    description: str
    type: RequirementType
    priority: RequirementPriority
    source: str
    owner: str
    tags: List[str] = Field(default_factory=list)

class UpdateRequirementRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[RequirementStatus] = None
    priority: Optional[RequirementPriority] = None
    tags: Optional[List[str]] = None

class RunTestCaseRequest(BaseModel):
    parameters: Dict[str, Any] = Field(default_factory=dict)
    environment: Optional[str] = None

class TestCaseResult(BaseModel):
    test_case_id: str
    status: TestResultStatus
    duration: int
    details: str
    artifacts: List[str] = Field(default_factory=list)
    timestamp: datetime = Field(default_factory=datetime.utcnow)

# WebSocket message models
class WebSocketMessage(BaseModel):
    type: str
    data: Dict[str, Any] = Field(default_factory=dict)

class StageUpdateMessage(WebSocketMessage):
    type: str = "stage_update"
    data: Dict[str, Any]

class RequirementUpdateMessage(WebSocketMessage):
    type: str = "requirement_update"
    data: Dict[str, Any]

class TestResultMessage(WebSocketMessage):
    type: str = "test_result"
    data: Dict[str, Any] 