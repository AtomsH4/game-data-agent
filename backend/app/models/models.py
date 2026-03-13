from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, Boolean, ForeignKey
from sqlalchemy.sql import func
from app.models.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    role = Column(String(50), default="viewer")
    created_at = Column(DateTime, server_default=func.now())

class DataSource(Base):
    __tablename__ = "datasources"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    type = Column(String(50), nullable=False)
    config = Column(JSON, nullable=False)
    enabled = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    report_type = Column(String(50), nullable=False)
    content = Column(JSON)
    status = Column(String(50), default="pending")
    scheduled_at = Column(DateTime, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

class Query(Base):
    __tablename__ = "queries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    question = Column(Text, nullable=False)
    intent = Column(String(50))
    result = Column(JSON)
    tokens_used = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())


class Simulation(Base):
    __tablename__ = "simulations"

    id = Column(String(50), primary_key=True)  # 格式: sim_时间戳
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    template_id = Column(String(50), nullable=False)
    parameters = Column(JSON, nullable=False)
    decision_description = Column(Text)
    result = Column(JSON, nullable=False)
    confidence_level = Column(String(20), nullable=False)
    confidence_score = Column(Integer)
    risk_level = Column(String(20), nullable=False)
    created_at = Column(DateTime, server_default=func.now())


# ============ Data Agent Models ============

class DataFile(Base):
    __tablename__ = "data_files"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    columns = Column(JSON, nullable=False)
    row_count = Column(Integer, default=0)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())


class DataSourceConfig(Base):
    __tablename__ = "data_source_configs"

    id = Column(Integer, primary_key=True, index=True)
    data_file_id = Column(Integer, ForeignKey("data_files.id"))
    python_code = Column(Text)
    result_data = Column(JSON)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())


class Chart(Base):
    __tablename__ = "charts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    chart_type = Column(String(50), nullable=False)
    config = Column(JSON, nullable=False)
    data_source_id = Column(Integer, ForeignKey("data_source_configs.id"))
    created_at = Column(DateTime, server_default=func.now())


class DataReport(Base):
    __tablename__ = "data_reports"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    layout_config = Column(JSON)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
