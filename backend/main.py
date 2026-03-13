from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

from app.api.routes import query, report, datasource, simulation, auth, data_agent

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("AI Decision Platform starting up...")
    # 初始化数据库表
    from app.models.database import init_db
    init_db()
    print("Database tables initialized")
    yield
    print("AI Decision Platform shutting down...")

app = FastAPI(
    title="AI Decision Platform",
    description="企业级AI决策平台 - 经营解读与智能问答",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "AI Decision Platform API", "version": "1.0.0"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}

# 注册路由
app.include_router(query.router)
app.include_router(report.router)
app.include_router(datasource.router)
app.include_router(simulation.router)
app.include_router(auth.router)
app.include_router(data_agent.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", 8000))
    )
