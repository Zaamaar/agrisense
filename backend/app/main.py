from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.routes import router
from .config import CORS_ORIGINS, DATABASE_IS_EPHEMERAL
from .database import init_db


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Farm with Plotly API", version="0.1.0",
              description="Agricultural intelligence: weather, soil and crop data for planting decisions.",
              lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_methods=["*"], allow_headers=["*"])
app.include_router(router)


@app.get("/api/status")
def status():
    return {"status": "ok", "database": "ephemeral" if DATABASE_IS_EPHEMERAL else "persistent"}


class EnsureApiPrefix:
    """Serve the API whether or not a reverse proxy strips the /api prefix before forwarding."""

    def __init__(self, inner):
        self.inner = inner

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            path = scope.get("path", "")
            if not path.startswith(("/api/", "/docs", "/openapi.json", "/redoc")) and path != "/api":
                scope = dict(scope, path="/api" + (path if path.startswith("/") else "/" + path))
        await self.inner(scope, receive, send)


fastapi_app = app
app = EnsureApiPrefix(fastapi_app)
