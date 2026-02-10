from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
from datetime import date, datetime, timedelta
import random

# Create tables
models.Base.metadata.create_all(bind=engine)

# Sample data for generating realistic employees
first_names = [
    "James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda",
    "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica",
    "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Nancy", "Daniel", "Lisa",
    "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra", "Donald", "Ashley",
    "Steven", "Kimberly", "Paul", "Emily", "Andrew", "Donna", "Joshua", "Michelle",
    "Kenneth", "Dorothy", "Kevin", "Carol", "Brian", "Amanda", "George", "Melissa",
    "Edward", "Deborah", "Ronald", "Stephanie", "Timothy", "Rebecca", "Jason", "Sharon",
    "Jeffrey", "Laura", "Ryan", "Cynthia", "Jacob", "Kathleen", "Gary", "Amy",
    "Nicholas", "Shirley", "Eric", "Angela", "Jonathan", "Helen", "Stephen", "Anna",
    "Larry", "Brenda", "Justin", "Pamela", "Scott", "Nicole", "Brandon", "Emma",
    "Benjamin", "Samantha", "Samuel", "Katherine", "Raymond", "Christine", "Gregory", "Debra",
    "Frank", "Rachel", "Alexander", "Catherine", "Patrick", "Carolyn", "Raymond", "Janet",
    "Jack", "Ruth", "Dennis", "Maria", "Jerry", "Heather", "Tyler", "Diane",
    "Aaron", "Virginia", "Jose", "Julie", "Adam", "Joyce", "Henry", "Victoria",
    "Nathan", "Olivia", "Douglas", "Kelly", "Zachary", "Christina", "Peter", "Lauren"
]

last_names = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
    "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas",
    "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White",
    "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young",
    "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores",
    "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell",
    "Carter", "Roberts", "Gomez", "Phillips", "Evans", "Turner", "Diaz", "Parker",
    "Cruz", "Edwards", "Collins", "Reyes", "Stewart", "Morris", "Morales", "Murphy",
    "Cook", "Rogers", "Gutierrez", "Ortiz", "Morgan", "Cooper", "Peterson", "Bailey",
    "Reed", "Kelly", "Howard", "Ramos", "Kim", "Cox", "Ward", "Richardson",
    "Watson", "Brooks", "Chavez", "Wood", "James", "Bennett", "Gray", "Mendoza",
    "Ruiz", "Hughes", "Price", "Alvarez", "Castillo", "Sanders", "Patel", "Myers",
    "Long", "Ross", "Foster", "Jimenez", "Powell", "Jenkins", "Perry", "Russell"
]

departments = [
    "Engineering", "Human Resources", "Finance", "Marketing", "Sales",
    "Operations", "IT", "Legal", "Customer Service", "Product Management",
    "Design", "Research & Development", "Quality Assurance", "Administration", "Procurement"
]

positions = {
    "Engineering": ["Software Engineer", "Senior Engineer", "Tech Lead", "Engineering Manager", "DevOps Engineer", "QA Engineer"],
    "Human Resources": ["HR Manager", "HR Specialist", "Recruiter", "HR Coordinator", "Benefits Administrator"],
    "Finance": ["Financial Analyst", "Accountant", "Finance Manager", "Controller", "Accounts Payable Specialist"],
    "Marketing": ["Marketing Manager", "Content Writer", "SEO Specialist", "Marketing Coordinator", "Brand Manager"],
    "Sales": ["Sales Manager", "Sales Representative", "Account Executive", "Business Development Manager"],
    "Operations": ["Operations Manager", "Operations Coordinator", "Logistics Specialist", "Supply Chain Analyst"],
    "IT": ["IT Manager", "System Administrator", "Network Engineer", "IT Support Specialist", "Database Administrator"],
    "Legal": ["Legal Counsel", "Compliance Officer", "Legal Assistant", "Contract Manager"],
    "Customer Service": ["Customer Service Manager", "Support Specialist", "Customer Success Manager"],
    "Product Management": ["Product Manager", "Product Owner", "Product Analyst", "UX Researcher"],
    "Design": ["UX Designer", "UI Designer", "Graphic Designer", "Design Lead"],
    "Research & Development": ["Research Scientist", "R&D Engineer", "Innovation Manager"],
    "Quality Assurance": ["QA Manager", "QA Analyst", "Test Engineer", "Quality Specialist"],
    "Administration": ["Administrative Assistant", "Office Manager", "Executive Assistant"],
    "Procurement": ["Procurement Manager", "Buyer", "Vendor Manager", "Procurement Specialist"]
}

def generate_employees(count=1000):
    db = SessionLocal()
    
    try:
        # Clear existing data
        print("Clearing existing data...")
        db.query(models.LearningEnrollment).delete()
        db.query(models.Course).delete()
        db.query(models.LegalDocument).delete()
        db.query(models.Payroll).delete()
        db.query(models.LeaveRequest).delete()
        db.query(models.Attendance).delete()
        db.query(models.Employee).delete()
        db.commit()
        
        print(f"Generating {count} employees...")
        employees = []
        
        for i in range(count):
            first_name = random.choice(first_names)
            last_name = random.choice(last_names)
            department = random.choice(departments)
            position = random.choice(positions[department])
            
            # Generate hire date between 2018 and 2024
            start_date = date(2018, 1, 1)
            end_date = date(2024, 12, 31)
            days_between = (end_date - start_date).days
            random_days = random.randint(0, days_between)
            hire_date = start_date + timedelta(days=random_days)
            
            # Generate salary based on position level
            base_salary = random.randint(45000, 150000)
            salary = round(base_salary / 1000) * 1000  # Round to nearest 1000
            
            employee = models.Employee(
                email=f"{first_name.lower()}.{last_name.lower()}{i}@company.com",
                full_name=f"{first_name} {last_name}",
                phone=f"+1-{random.randint(200, 999)}-{random.randint(100, 999)}-{random.randint(1000, 9999)}",
                department=department,
                position=position,
                hire_date=hire_date,
                salary=float(salary),
                is_active=random.random() > 0.05  # 95% active
            )
            db.add(employee)
            employees.append(employee)
            
            if (i + 1) % 100 == 0:
                print(f"  Generated {i + 1} employees...")
                db.commit()
        
        db.commit()
        print(f"✅ Created {len(employees)} employees")
        
        # Generate attendance for active employees (last 30 days)
        print("Generating attendance records...")
        active_employees = [e for e in employees if e.is_active]
        today = date.today()
        
        attendance_count = 0
        for employee in active_employees[:500]:  # First 500 employees for performance
            for days_ago in range(30):
                attendance_date = today - timedelta(days=days_ago)
                if attendance_date.weekday() < 5:  # Weekdays only
                    if random.random() > 0.1:  # 90% attendance rate
                        check_in_time = datetime.combine(attendance_date, datetime.min.time()) + timedelta(hours=9, minutes=random.randint(0, 30))
                        check_out_time = check_in_time + timedelta(hours=8, minutes=random.randint(0, 60)) if days_ago > 0 else None
                        
                        attendance = models.Attendance(
                            employee_id=employee.id,
                            date=attendance_date,
                            check_in=check_in_time,
                            check_out=check_out_time,
                            status="Present"
                        )
                        db.add(attendance)
                        attendance_count += 1
        
        db.commit()
        print(f"✅ Created {attendance_count} attendance records")
        
        # Generate leave requests
        print("Generating leave requests...")
        leave_count = 0
        for employee in random.sample(active_employees, min(100, len(active_employees))):
            leave_type = random.choice(["Annual", "Sick", "Casual"])
            start_date = today + timedelta(days=random.randint(1, 60))
            duration = random.randint(1, 5)
            
            leave = models.LeaveRequest(
                employee_id=employee.id,
                leave_type=leave_type,
                start_date=start_date,
                end_date=start_date + timedelta(days=duration),
                reason=f"{leave_type} leave request",
                status=random.choice(["Pending", "Approved", "Rejected"])
            )
            db.add(leave)
            leave_count += 1
        
        db.commit()
        print(f"✅ Created {leave_count} leave requests")
        
        # Generate payroll
        print("Generating payroll records...")
        current_month = today.month
        current_year = today.year
        
        payroll_count = 0
        for employee in active_employees:
            payroll = models.Payroll(
                employee_id=employee.id,
                month=current_month,
                year=current_year,
                basic_salary=employee.salary,
                allowances=employee.salary * 0.1,
                deductions=employee.salary * 0.05,
                net_salary=employee.salary + (employee.salary * 0.1) - (employee.salary * 0.05),
                status=random.choice(["Pending", "Processed", "Paid"])
            )
            db.add(payroll)
            payroll_count += 1
        
        db.commit()
        print(f"✅ Created {payroll_count} payroll records")
        
        # Generate courses and enrollments
        print("Generating courses...")
        courses_data = [
            {"title": "Python Programming", "description": "Learn Python from basics", "duration_hours": 40, "category": "Programming"},
            {"title": "Leadership Skills", "description": "Develop leadership abilities", "duration_hours": 24, "category": "Management"},
            {"title": "Data Analytics", "description": "Master data analysis", "duration_hours": 32, "category": "Data Science"},
            {"title": "Communication Skills", "description": "Improve communication", "duration_hours": 16, "category": "Soft Skills"},
            {"title": "Cybersecurity", "description": "Security best practices", "duration_hours": 20, "category": "Security"},
            {"title": "Project Management", "description": "PM methodologies", "duration_hours": 28, "category": "Management"},
            {"title": "Excel Advanced", "description": "Advanced Excel techniques", "duration_hours": 16, "category": "Tools"},
            {"title": "Public Speaking", "description": "Presentation skills", "duration_hours": 12, "category": "Soft Skills"},
        ]
        
        courses = []
        for course_data in courses_data:
            course = models.Course(**course_data, is_active=True)
            db.add(course)
            courses.append(course)
        
        db.commit()
        print(f"✅ Created {len(courses)} courses")
        
        # Generate enrollments
        print("Generating learning enrollments...")
        enrollment_count = 0
        for employee in random.sample(active_employees, min(200, len(active_employees))):
            num_courses = random.randint(1, 3)
            for course in random.sample(courses, num_courses):
                progress = random.randint(0, 100)
                enrollment = models.LearningEnrollment(
                    employee_id=employee.id,
                    course_id=course.id,
                    progress_percentage=progress,
                    status="Completed" if progress == 100 else "In Progress",
                    completion_date=datetime.now() if progress == 100 else None
                )
                db.add(enrollment)
                enrollment_count += 1
        
        db.commit()
        print(f"✅ Created {enrollment_count} enrollments")
        
        print("\n🎉 Database populated successfully!")
        print(f"   - {len(employees)} Employees")
        print(f"   - {attendance_count} Attendance records")
        print(f"   - {leave_count} Leave requests")
        print(f"   - {payroll_count} Payroll records")
        print(f"   - {len(courses)} Courses")
        print(f"   - {enrollment_count} Enrollments")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    generate_employees(1000)
