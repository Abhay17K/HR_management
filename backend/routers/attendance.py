from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, date
import models
import schemas
from database import get_db

router = APIRouter(prefix="/attendance", tags=["attendance"])

@router.post("/checkin")
def check_in(employee_id: int, db: Session = Depends(get_db)):
    today = date.today()
    existing = db.query(models.Attendance).filter(
        models.Attendance.employee_id == employee_id,
        models.Attendance.date == today
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Already checked in today")
    
    attendance = models.Attendance(
        employee_id=employee_id,
        date=today,
        check_in=datetime.now(),
        status="Present"
    )
    db.add(attendance)
    db.commit()
    db.refresh(attendance)
    return attendance

@router.post("/checkout")
def check_out(employee_id: int, db: Session = Depends(get_db)):
    today = date.today()
    attendance = db.query(models.Attendance).filter(
        models.Attendance.employee_id == employee_id,
        models.Attendance.date == today
    ).first()
    
    if not attendance:
        raise HTTPException(status_code=404, detail="No check-in record found for today")
    
    if attendance.check_out:
        raise HTTPException(status_code=400, detail="Already checked out")
    
    attendance.check_out = datetime.now()
    db.commit()
    db.refresh(attendance)
    return attendance

@router.get("/", response_model=List[schemas.Attendance])
def get_attendance(employee_id: int = None, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    query = db.query(models.Attendance)
    if employee_id:
        query = query.filter(models.Attendance.employee_id == employee_id)
    return query.offset(skip).limit(limit).all()

@router.post("/leave", response_model=schemas.LeaveRequest)
def create_leave_request(leave: schemas.LeaveRequestCreate, db: Session = Depends(get_db)):
    db_leave = models.LeaveRequest(**leave.dict())
    db.add(db_leave)
    db.commit()
    db.refresh(db_leave)
    return db_leave

@router.get("/leave", response_model=List[schemas.LeaveRequest])
def get_leave_requests(employee_id: int = None, db: Session = Depends(get_db)):
    query = db.query(models.LeaveRequest)
    if employee_id:
        query = query.filter(models.LeaveRequest.employee_id == employee_id)
    return query.all()

@router.put("/leave/{leave_id}/approve")
def approve_leave(leave_id: int, db: Session = Depends(get_db)):
    leave = db.query(models.LeaveRequest).filter(models.LeaveRequest.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave request not found")
    
    leave.status = "Approved"
    db.commit()
    return {"message": "Leave approved"}

@router.put("/leave/{leave_id}/reject")
def reject_leave(leave_id: int, db: Session = Depends(get_db)):
    leave = db.query(models.LeaveRequest).filter(models.LeaveRequest.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave request not found")
    
    leave.status = "Rejected"
    db.commit()
    return {"message": "Leave rejected"}
