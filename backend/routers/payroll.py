from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date
import models
import schemas
from database import get_db

router = APIRouter(prefix="/payroll", tags=["payroll"])

@router.post("/", response_model=schemas.Payroll)
def create_payroll(payroll: schemas.PayrollCreate, db: Session = Depends(get_db)):
    # Calculate net salary
    net_salary = payroll.basic_salary + payroll.allowances - payroll.deductions
    
    db_payroll = models.Payroll(
        **payroll.dict(),
        net_salary=net_salary
    )
    db.add(db_payroll)
    db.commit()
    db.refresh(db_payroll)
    return db_payroll

@router.get("/", response_model=List[schemas.Payroll])
def get_payroll(employee_id: int = None, month: int = None, year: int = None, db: Session = Depends(get_db)):
    query = db.query(models.Payroll)
    if employee_id:
        query = query.filter(models.Payroll.employee_id == employee_id)
    if month:
        query = query.filter(models.Payroll.month == month)
    if year:
        query = query.filter(models.Payroll.year == year)
    return query.all()

@router.get("/{payroll_id}", response_model=schemas.Payroll)
def get_payroll_by_id(payroll_id: int, db: Session = Depends(get_db)):
    payroll = db.query(models.Payroll).filter(models.Payroll.id == payroll_id).first()
    if not payroll:
        raise HTTPException(status_code=404, detail="Payroll record not found")
    return payroll

@router.put("/{payroll_id}/process")
def process_payroll(payroll_id: int, db: Session = Depends(get_db)):
    payroll = db.query(models.Payroll).filter(models.Payroll.id == payroll_id).first()
    if not payroll:
        raise HTTPException(status_code=404, detail="Payroll record not found")
    
    payroll.status = "Processed"
    payroll.payment_date = date.today()
    db.commit()
    return {"message": "Payroll processed successfully"}

@router.put("/{payroll_id}/pay")
def mark_as_paid(payroll_id: int, db: Session = Depends(get_db)):
    payroll = db.query(models.Payroll).filter(models.Payroll.id == payroll_id).first()
    if not payroll:
        raise HTTPException(status_code=404, detail="Payroll record not found")
    
    payroll.status = "Paid"
    db.commit()
    return {"message": "Payroll marked as paid"}

@router.post("/generate-monthly")
def generate_monthly_payroll(month: int, year: int, db: Session = Depends(get_db)):
    """Generate payroll for all active employees for a given month"""
    employees = db.query(models.Employee).filter(models.Employee.is_active == True).all()
    
    created_count = 0
    for employee in employees:
        # Check if payroll already exists
        existing = db.query(models.Payroll).filter(
            models.Payroll.employee_id == employee.id,
            models.Payroll.month == month,
            models.Payroll.year == year
        ).first()
        
        if not existing:
            net_salary = employee.salary  # Basic calculation
            payroll = models.Payroll(
                employee_id=employee.id,
                month=month,
                year=year,
                basic_salary=employee.salary,
                net_salary=net_salary
            )
            db.add(payroll)
            created_count += 1
    
    db.commit()
    return {"message": f"Generated payroll for {created_count} employees"}
