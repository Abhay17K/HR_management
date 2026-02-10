from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class Employee(Base):
    __tablename__ = "employees"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    full_name = Column(String)
    phone = Column(String)
    department = Column(String)
    position = Column(String)
    hire_date = Column(Date)
    salary = Column(Float)
    is_active = Column(Boolean, default=True)
    
    # Relationships
    attendance_records = relationship("Attendance", back_populates="employee")
    payroll_records = relationship("Payroll", back_populates="employee")
    learning_enrollments = relationship("LearningEnrollment", back_populates="employee")

class Attendance(Base):
    __tablename__ = "attendance"
    
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"))
    date = Column(Date)
    check_in = Column(DateTime)
    check_out = Column(DateTime, nullable=True)
    status = Column(String)  # Present, Absent, Leave, Half-day
    notes = Column(Text, nullable=True)
    
    employee = relationship("Employee", back_populates="attendance_records")

class LeaveRequest(Base):
    __tablename__ = "leave_requests"
    
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"))
    leave_type = Column(String)  # Sick, Casual, Annual
    start_date = Column(Date)
    end_date = Column(Date)
    reason = Column(Text)
    status = Column(String, default="Pending")  # Pending, Approved, Rejected
    created_at = Column(DateTime, default=datetime.utcnow)

class Payroll(Base):
    __tablename__ = "payroll"
    
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"))
    month = Column(Integer)
    year = Column(Integer)
    basic_salary = Column(Float)
    allowances = Column(Float, default=0)
    deductions = Column(Float, default=0)
    net_salary = Column(Float)
    payment_date = Column(Date, nullable=True)
    status = Column(String, default="Pending")  # Pending, Processed, Paid
    
    employee = relationship("Employee", back_populates="payroll_records")

class LegalDocument(Base):
    __tablename__ = "legal_documents"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    document_type = Column(String)  # Contract, Policy, Compliance
    file_path = Column(String)
    uploaded_by = Column(String)
    upload_date = Column(DateTime, default=datetime.utcnow)
    expiry_date = Column(Date, nullable=True)
    description = Column(Text, nullable=True)

class Course(Base):
    __tablename__ = "courses"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    description = Column(Text)
    duration_hours = Column(Integer)
    category = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    enrollments = relationship("LearningEnrollment", back_populates="course")

class LearningEnrollment(Base):
    __tablename__ = "learning_enrollments"
    
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    enrollment_date = Column(DateTime, default=datetime.utcnow)
    completion_date = Column(DateTime, nullable=True)
    progress_percentage = Column(Integer, default=0)
    status = Column(String, default="In Progress")  # In Progress, Completed, Dropped
    
    employee = relationship("Employee", back_populates="learning_enrollments")
    course = relationship("Course", back_populates="enrollments")
