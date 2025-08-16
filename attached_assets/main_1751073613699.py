 # main.py
from fastapi import FastAPI
from agents.booking_agent import router as booking_router
from agents.check_agent import router as check_router
from models import Base
from database import engine

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Flying Agent API",
    description="API for flight booking and check-in services",
    version="1.0.0"
)

get_db = lambda: None  # Placeholder for database dependency, replace with actual dependency injection

app.include_router(booking_router, prefix="/booking", tags=["Booking"])
app.include_router(check_router, prefix="/check", tags=["Check-In"])

@app.get("/")
async def root():
    return {"message": "Flying Agent API is running"}