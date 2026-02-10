# HR Management System

A comprehensive HR Management System built with FastAPI (backend) and React + Vite (frontend).

## Features

- **Employee Management**: Add, view, update, and deactivate employees
- **Attendance Tracking**: Check-in/out system and leave management
- **Payroll Processing**: Salary calculation and payroll management
- **Legal Documents**: Document management and compliance tracking
- **Learning & Development**: Course management and employee training tracking

## Tech Stack

**Backend:**
- FastAPI
- SQLAlchemy
- SQLite
- Python 3.8+

**Frontend:**
- React 18
- Vite
- TailwindCSS
- Axios

## Installation

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

### Frontend Setup

```bash
cd frontend
npm install
```

## Running the Application

### Start Backend Server

```bash
cd backend
uvicorn main:app --reload
```

Backend runs on: http://localhost:8000

### Start Frontend Dev Server

```bash
cd frontend
npm run dev
```

Frontend runs on: http://localhost:5173

## Database Setup

To populate the database with sample data (1000 employees):

```bash
cd backend
python seed_data.py
```

## Project Structure

```
HR_management/
├── backend/
│   ├── main.py           # FastAPI application
│   ├── models.py         # Database models
│   ├── database.py       # Database configuration
│   ├── seed_data.py      # Sample data generator
│   └── requirements.txt  # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   └── App.jsx       # Main app component
│   ├── package.json      # Node dependencies
│   └── vite.config.js    # Vite configuration
└── README.md
```

## API Documentation

Once the backend is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## License

MIT License
