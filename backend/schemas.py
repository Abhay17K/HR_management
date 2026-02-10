from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional

# Employee Schemas
class EmployeeBase(BaseModel):
    email: str
    full_name: str
    phone: str
    department: str
    position: str
    hire_date: date
    salary: float

class EmployeeCreate(EmployeeBase):
    pass

class Employee(EmployeeBase):
    id: int
    is_active: bool
    
    class Config:
        from_attributes = True

# Attendance Schemas
class AttendanceBase(BaseModel):
    employee_id: int
    date: date
    status: str
    notes: Optional[str] = None

class AttendanceCreate(AttendanceBase):
    check_in: datetime
    check_out: Optional[datetime] = None

class Attendance(AttendanceBase):
    id: int
    check_in: datetime
    check_out: Optional[datetime]
    
    class Config:
        from_attributes = True

# Leave Request Schemas
class LeaveRequestBase(BaseModel):
    employee_id: int
    leave_type: str
    start_date: date
    end_date: date
    reason: str

class LeaveRequestCreate(LeaveRequestBase):
    pass

class LeaveRequest(LeaveRequestBase):
    id: int
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Payroll Schemas
class PayrollBase(BaseModel):
    employee_id: int
    month: int
    year: int
    basic_salary: float
    allowances: float = 0
    deductions: float = 0

class PayrollCreate(PayrollBase):
    pass

class Payroll(PayrollBase):
    id: int
    net_salary: float
    payment_date: Optional[date]
    status: str
    
    class Config:
        from_attributes = True

# Legal Document Schemas
class LegalDocumentBase(BaseModel):
    title: str
    document_type: str
    file_path: str
    uploaded_by: str
    description: Optional[str] = None
    expiry_date: Optional[date] = None

class LegalDocumentCreate(LegalDocumentBase):
    pass

class LegalDocument(LegalDocumentBase):
    id: int
    upload_date: datetime
    
    class Config:
        from_attributes = True

# Course Schemas
class CourseBase(BaseModel):
    title: str
    description: str
    duration_hours: int
    category: str

class CourseCreate(CourseBase):
    pass

class Course(CourseBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# Learning Enrollment Schemas
class LearningEnrollmentBase(BaseModel):
    employee_id: int
    course_id: int

class LearningEnrollmentCreate(LearningEnrollmentBase):
    pass

class LearningEnrollment(LearningEnrollmentBase):
    id: int
    enrollment_date: datetime
    completion_date: Optional[datetime]
    progress_percentage: int
    status: str
    
    class Config:
        from_attributes = True
