from sqlalchemy import create_engine, Column, String, Integer, Float, DateTime, Text, Boolean, ForeignKey, Enum as SQLEnum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from sqlalchemy.pool import StaticPool
from datetime import datetime
import os
from typing import Optional

from backend.config import settings

# Database URL - use environment variable or default to SQLite for development
DATABASE_URL = settings.DATABASE_URL

# Create engine
engine = create_engine(
    DATABASE_URL,
    poolclass=StaticPool,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)

# Create SessionLocal class
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create Base class
Base = declarative_base()

# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# SQLAlchemy Models
class ProjectDB(Base):
    __tablename__ = "projects"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text)
    status = Column(String, nullable=False)
    start_date = Column(DateTime, default=datetime.utcnow)
    end_date = Column(DateTime, nullable=True)
    stakeholders = Column(Text)  # JSON string
    
    # Relationships
    requirements = relationship("RequirementDB", back_populates="project")
    components = relationship("ComponentDB", back_populates="project")
    test_cases = relationship("TestCaseDB", back_populates="project")
    v_model_stages = relationship("VModelStageDB", back_populates="project")

class RequirementDB(Base):
    __tablename__ = "requirements"
    
    id = Column(String, primary_key=True, index=True)
    project_id = Column(String, ForeignKey("projects.id"))
    title = Column(String, nullable=False)
    description = Column(Text)
    type = Column(String, nullable=False)
    priority = Column(String, nullable=False)
    status = Column(String, nullable=False)
    source = Column(String)
    owner = Column(String)
    created = Column(DateTime, default=datetime.utcnow)
    modified = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    tags = Column(Text)  # JSON string
    
    # Relationships
    project = relationship("ProjectDB", back_populates="requirements")

class ComponentDB(Base):
    __tablename__ = "components"
    
    id = Column(String, primary_key=True, index=True)
    project_id = Column(String, ForeignKey("projects.id"))
    name = Column(String, nullable=False)
    type = Column(String)
    description = Column(Text)
    status = Column(String, nullable=False)
    requirements = Column(Text)  # JSON string
    artifacts = Column(Text)  # JSON string
    parent = Column(String, nullable=True)
    children = Column(Text)  # JSON string
    
    # Relationships
    project = relationship("ProjectDB", back_populates="components")

class TestCaseDB(Base):
    __tablename__ = "test_cases"
    
    id = Column(String, primary_key=True, index=True)
    project_id = Column(String, ForeignKey("projects.id"))
    name = Column(String, nullable=False)
    description = Column(Text)
    type = Column(String, nullable=False)
    status = Column(String, nullable=False)
    requirements = Column(Text)  # JSON string
    components = Column(Text)  # JSON string
    artifacts = Column(Text)  # JSON string
    
    # Relationships
    project = relationship("ProjectDB", back_populates="test_cases")
    results = relationship("TestResultDB", back_populates="test_case")

class TestResultDB(Base):
    __tablename__ = "test_results"
    
    id = Column(String, primary_key=True, index=True)
    test_case_id = Column(String, ForeignKey("test_cases.id"))
    status = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    duration = Column(Integer)  # milliseconds
    details = Column(Text)
    artifacts = Column(Text)  # JSON string
    
    # Relationships
    test_case = relationship("TestCaseDB", back_populates="results")

class VModelStageDB(Base):
    __tablename__ = "v_model_stages"
    
    id = Column(String, primary_key=True, index=True)
    project_id = Column(String, ForeignKey("projects.id"))
    name = Column(String, nullable=False)
    description = Column(Text)
    phase = Column(String, nullable=False)
    position_x = Column(Float)
    position_y = Column(Float)
    status = Column(String, nullable=False)
    progress = Column(Float, default=0.0)
    requirements = Column(Text)  # JSON string
    dependencies = Column(Text)  # JSON string
    color = Column(String, default="#3b82f6")
    
    # Relationships
    project = relationship("ProjectDB", back_populates="v_model_stages")

# Kanban Task model
class KanbanTaskDB(Base):
    __tablename__ = "kanban_tasks"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    status = Column(String, nullable=False)  # todo, in_progress, done
    assignee = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# SYSML Document model
class SysMLDocumentDB(Base):
    __tablename__ = "sysml_documents"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    project_id = Column(String, nullable=False, index=True)
    feature = Column(String, nullable=True, index=True)
    content = Column(Text, nullable=False)  # Store JSON as text
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# MBSE Tool model
class MBSEToolDB(Base):
    __tablename__ = "mbse_tools"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)
    description = Column(Text)
    use_case = Column(String, nullable=True)

# MBSE Tool Flow model
class MBSEToolFlowDB(Base):
    __tablename__ = "mbse_tool_flows"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    project_id = Column(String, nullable=False, index=True)
    source_tool_id = Column(Integer, ForeignKey('mbse_tools.id'), nullable=False)
    target_tool_id = Column(Integer, ForeignKey('mbse_tools.id'), nullable=False)
    flow_data = Column(Text, nullable=True)  # Store JSON as text
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# Template model
class TemplateDB(Base):
    __tablename__ = "templates"
    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    data = Column(Text)  # Store full template as JSON string
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# Workflow Progress model
class WorkflowProgressDB(Base):
    __tablename__ = "workflow_progress"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, nullable=True, index=True)  # Optional: for multi-user
    template_id = Column(String, nullable=False, index=True)
    current_step = Column(String, nullable=False)
    step_data = Column(Text)  # Store all step data as JSON string
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# Simulation Config model
class SimulationConfigDB(Base):
    __tablename__ = "simulation_configs"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    workflow_progress_id = Column(Integer, ForeignKey('workflow_progress.id'), nullable=True)
    template_id = Column(String, nullable=True, index=True)
    tool_name = Column(String, nullable=False)
    config_data = Column(Text)  # Store config as JSON string
    attached_files = Column(Text)  # Store file info as JSON string
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# Create all tables
def create_tables():
    Base.metadata.create_all(bind=engine) 