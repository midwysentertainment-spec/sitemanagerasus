import os
from fastapi.staticfiles import StaticFiles
from app.plans.router import router as plans_router

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth.router import router as auth_router
from app.sites.router import router as sites_router
from app.objects.router import router as objects_router
from app.anomalies.router import router as anomalies_router
from app.dashboard.router import router as dashboard_router
from app.search.router import router as search_router
from app.inspections.router import router as inspections_router
from app.setup.router import router as setup_router
from app.mobile.router import router as mobile_router

app = FastAPI(
    title="SiteManager OS API",
    version="1.0.0"
)

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_URL,
        "http://localhost:5173",
        "http://127.0.0.1:5173",
	"http://192.168.1.20:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
def root():
    return {"status": "ok", "app": "SiteManager OS"}

app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(sites_router, prefix="/sites", tags=["Sites"])
app.include_router(objects_router, prefix="/objects", tags=["Objects"])
app.include_router(anomalies_router, prefix="/anomalies", tags=["Anomalies"])
app.include_router(dashboard_router, prefix="/dashboard", tags=["Dashboard"])
app.include_router(search_router, prefix="/search", tags=["Search"])
app.include_router(inspections_router, prefix="/inspections", tags=["Inspections"])
app.include_router(setup_router, prefix="/setup", tags=["Setup"])
app.include_router(plans_router, prefix="/plans", tags=["Plans"])
app.include_router(mobile_router, prefix="/mobile", tags=["Mobile"])