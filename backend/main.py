from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models
from routers import employees, attendance, payroll, legal, learning

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="HR Management System", version="1.0.0")

origins = [
    "http://localhost:5173",  # React default port
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(employees.router)
app.include_router(attendance.router)
app.include_router(payroll.router)
app.include_router(legal.router)
app.include_router(learning.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to HR Management System API", "version": "1.0.0"}
