import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Student
from ..schemas import StudentCreate, StudentUpdate, StudentResponse
from .auth import verify_admin

router = APIRouter()


@router.get("/", response_model=list[StudentResponse])
def get_all_students(db: Session = Depends(get_db)):
    students = db.query(Student).order_by(Student.name).all()
    return students


@router.get("/{student_id}", response_model=StudentResponse)
def get_student(student_id: int, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.post("/", response_model=StudentResponse, status_code=201)
def create_student(student: StudentCreate, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    existing = db.query(Student).filter(Student.roll_number == student.roll_number).first()
    if existing:
        raise HTTPException(status_code=400, detail="Roll number already exists")
    db_student = Student(
        name=student.name,
        contact=student.contact,
        class_=student.class_,
        roll_number=student.roll_number,
        parent_name=student.parent_name,
        address=student.address,
        date_of_birth=student.date_of_birth,
    )
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    return db_student


@router.put("/{student_id}", response_model=StudentResponse)
def update_student(student_id: int, student: StudentUpdate, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_student = db.query(Student).filter(Student.id == student_id).first()
    if not db_student:
        raise HTTPException(status_code=404, detail="Student not found")
    update_data = student.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if key == "class_":
            setattr(db_student, "class_", value)
        else:
            setattr(db_student, key, value)
    db.commit()
    db.refresh(db_student)
    return db_student


@router.delete("/{student_id}")
def delete_student(student_id: int, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_student = db.query(Student).filter(Student.id == student_id).first()
    if not db_student:
        raise HTTPException(status_code=404, detail="Student not found")
    db.delete(db_student)
    db.commit()
    return {"message": "Student deleted successfully"}


@router.post("/{student_id}/photo")
def upload_student_photo(student_id: int, file: UploadFile = File(...), db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_student = db.query(Student).filter(Student.id == student_id).first()
    if not db_student:
        raise HTTPException(status_code=404, detail="Student not found")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
        raise HTTPException(status_code=400, detail="Only image files allowed")

    filename = f"student_{student_id}_{uuid.uuid4().hex[:8]}{ext}"
    filepath = os.path.join("uploads", filename)
    with open(filepath, "wb") as f:
        content = file.file.read()
        if len(content) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="File too large (max 5MB)")
        f.write(content)

    db_student.photo_url = f"/uploads/{filename}"
    db.commit()
    return {"photo_url": db_student.photo_url}
