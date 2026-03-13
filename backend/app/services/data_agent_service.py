import os
import json
from typing import Optional
from sqlalchemy.orm import Session
from app.models.models import DataFile, DataSourceConfig, Chart, DataReport

# 获取后端目录的绝对路径
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads", "data_files")


class DataAgentService:
    def __init__(self, db: Session):
        self.db = db

    def upload_file(self, filename: str, content: bytes, user_id: Optional[int] = None) -> DataFile:
        """上传数据文件"""
        import logging
        logger = logging.getLogger(__name__)

        try:
            os.makedirs(UPLOAD_DIR, exist_ok=True)
            file_path = os.path.join(UPLOAD_DIR, filename)

            # 保存文件内容
            with open(file_path, 'wb') as f:
                f.write(content)

            # 解析文件
            columns = {}
            row_count = 0
            try:
                import pandas as pd
                if filename.endswith('.csv'):
                    df = pd.read_csv(file_path)
                else:
                    df = pd.read_excel(file_path)

                columns = {col: str(dtype) for col, dtype in df.dtypes.items()}
                row_count = len(df)
                logger.info(f"Parsed file: {filename}, columns: {columns}, rows: {row_count}")
            except Exception as e:
                logger.error(f"Error parsing file: {e}")
                columns = {}
                row_count = 0

            data_file = DataFile(
                filename=filename,
                file_path=file_path,
                columns=columns,
                row_count=row_count,
                user_id=user_id
            )
            self.db.add(data_file)
            self.db.commit()
            self.db.refresh(data_file)
            return data_file
        except Exception as e:
            logger.error(f"Upload error: {e}")
            raise

    def get_user_files(self, user_id: Optional[int] = None) -> list[DataFile]:
        """获取用户上传的文件列表"""
        query = self.db.query(DataFile)
        if user_id:
            query = query.filter(DataFile.user_id == user_id)
        return query.order_by(DataFile.created_at.desc()).all()

    def generate_python_code(self, data_file_id: int, analysis_goal: str) -> str:
        """生成 Python 执行代码"""
        data_file = self.db.query(DataFile).get(data_file_id)
        if not data_file:
            raise ValueError("数据文件不存在")

        columns = list(data_file.columns.keys()) if data_file.columns else []

        code = f"""import pandas as pd
import numpy as np

# 读取数据
df = pd.read_csv('{data_file.file_path}')

# 数据列: {columns}
# 分析目标: {analysis_goal}

# 数据预处理
df.head()

# 执行分析（请根据需求修改代码）
result = df.describe()"""
        return code

    def create_data_source_config(self, data_file_id: int, user_id: Optional[int] = None) -> DataSourceConfig:
        """创建数据源配置"""
        config = DataSourceConfig(
            data_file_id=data_file_id,
            python_code="",
            result_data=None,
            user_id=user_id
        )
        self.db.add(config)
        self.db.commit()
        self.db.refresh(config)
        return config

    def execute_code(self, config_id: int, python_code: str) -> dict:
        """执行 Python 代码（简化版，实际需要沙箱）"""
        data_config = self.db.query(DataSourceConfig).get(config_id)
        if not data_config:
            raise ValueError("数据源配置不存在")

        data_file = self.db.query(DataFile).get(data_config.data_file_id)
        if not data_file:
            raise ValueError("数据文件不存在")

        try:
            # 创建本地执行环境
            import pandas as pd
            import numpy as np

            local_vars = {}
            exec(python_code, {'pd': pd, 'np': np, 'df': None}, local_vars)

            # 获取 result 变量
            result_data = []
            columns = []
            if 'result' in local_vars:
                result_df = local_vars['result']
                if hasattr(result_df, 'to_dict'):
                    result_data = result_df.head(100).to_dict(orient='records')
                    columns = list(result_df.columns) if hasattr(result_df, 'columns') else []

            data_config.python_code = python_code
            data_config.result_data = result_data
            self.db.commit()

            return {
                'result_data': result_data,
                'columns': columns
            }
        except Exception as e:
            raise ValueError(f"代码执行错误: {str(e)}")

    def create_chart(self, data_source_id: int, chart_type: str, config: dict) -> Chart:
        """创建图表"""
        chart = Chart(
            name=config.get('title', '未命名图表'),
            chart_type=chart_type,
            config=config,
            data_source_id=data_source_id
        )
        self.db.add(chart)
        self.db.commit()
        self.db.refresh(chart)
        return chart

    def get_chart_library(self, data_source_id: int) -> list[Chart]:
        """获取图表库"""
        return self.db.query(Chart).filter(
            Chart.data_source_id == data_source_id
        ).all()

    def get_chart(self, chart_id: int) -> Optional[Chart]:
        """获取图表"""
        return self.db.query(Chart).get(chart_id)

    def create_report(self, name: str, layout_config: dict, user_id: Optional[int] = None) -> DataReport:
        """创建报表"""
        report = DataReport(
            name=name,
            layout_config=layout_config,
            user_id=user_id
        )
        self.db.add(report)
        self.db.commit()
        self.db.refresh(report)
        return report

    def get_user_reports(self, user_id: Optional[int] = None) -> list[DataReport]:
        """获取用户报表列表"""
        query = self.db.query(DataReport)
        if user_id:
            query = query.filter(DataReport.user_id == user_id)
        return query.order_by(DataReport.created_at.desc()).all()

    def get_report(self, report_id: int) -> Optional[DataReport]:
        """获取报表详情"""
        return self.db.query(DataReport).get(report_id)
