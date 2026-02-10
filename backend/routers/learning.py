from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
import models
import schemas
from database import get_db

router = APIRouter(prefix="/learning", tags=["learning"])

# Course Management
@router.post("/courses", response_model=schemas.Course)
def create_course(course: schemas.CourseCreate, db: Session = Depends(get_db)):
    db_course = models.Course(**course.dict())
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    return db_course

@router.get("/courses", response_model=List[schemas.Course])
def get_courses(category: str = None, db: Session = Depends(get_db)):
    query = db.query(models.Course).filter(models.Course.is_active == True)
    if category:
        query = query.filter(models.Course.category == category)
    return query.all()

@router.get("/courses/{course_id}", response_model=schemas.Course)
def get_course(course_id: int, db: Session = Depends(get_db)):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

# Enrollment Management
@router.post("/enrollments", response_model=schemas.LearningEnrollment)
def enroll_employee(enrollment: schemas.LearningEnrollmentCreate, db: Session = Depends(get_db)):
    # Check if already enrolled
    existing = db.query(models.LearningEnrollment).filter(
        models.LearningEnrollment.employee_id == enrollment.employee_id,
        models.LearningEnrollment.course_id == enrollment.course_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Employee already enrolled in this course")
    
    db_enrollment = models.LearningEnrollment(**enrollment.dict())
    db.add(db_enrollment)
    db.commit()
    db.refresh(db_enrollment)
    return db_enrollment

@router.get("/enrollments", response_model=List[schemas.LearningEnrollment])
def get_enrollments(employee_id: int = None, course_id: int = None, db: Session = Depends(get_db)):
    query = db.query(models.LearningEnrollment)
    if employee_id:
        query = query.filter(models.LearningEnrollment.employee_id == employee_id)
    if course_id:
        query = query.filter(models.LearningEnrollment.course_id == course_id)
    return query.all()

@router.put("/enrollments/{enrollment_id}/progress")
def update_progress(enrollment_id: int, progress: int, db: Session = Depends(get_db)):
    enrollment = db.query(models.LearningEnrollment).filter(
        models.LearningEnrollment.id == enrollment_id
    ).first()
    
    if not enrollment:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    
    enrollment.progress_percentage = progress
    
    if progress >= 100:
        enrollment.status = "Completed"
        enrollment.completion_date = datetime.now()
    
    db.commit()
    db.refresh(enrollment)
    return enrollment
