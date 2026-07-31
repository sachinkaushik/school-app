import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Teacher
from ..schemas import TeacherCreate, TeacherUpdate, TeacherResponse
from .auth import verify_admin

router = APIRouter()


@router.get("/", response_model=list[TeacherResponse])
def get_all_teachers(db: Session = Depends(get_db)):
    teachers = db.query(Teacher).order_by(Teacher.name).all()
    return teachers


@router.get("/{teacher_id}", response_model=TeacherResponse)
def get_teacher(teacher_id: int, db: Session = Depends(get_db)):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")
    return teacher


@router.post("/", response_model=TeacherResponse, status_code=201)
def create_teacher(teacher: TeacherCreate, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_teacher = Teacher(
        name=teacher.name,
        contact=teacher.contact,
        subject=teacher.subject,
        qualification=teacher.qualification,
        experience_years=teacher.experience_years,
    )
    db.add(db_teacher)
    db.commit()
    db.refresh(db_teacher)
    return db_teacher


@router.put("/{teacher_id}", response_model=TeacherResponse)
def update_teacher(teacher_id: int, teacher: TeacherUpdate, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not db_teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")
    update_data = teacher.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_teacher, key, value)
    db.commit()
    db.refresh(db_teacher)
    return db_teacher


@router.delete("/{teacher_id}")
def delete_teacher(teacher_id: int, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not db_teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")
    db.delete(db_teacher)
    db.commit()
    return {"message": "Teacher deleted successfully"}


@router.post("/{teacher_id}/photo")
def upload_teacher_photo(teacher_id: int, file: UploadFile = File(...), db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not db_teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
        raise HTTPException(status_code=400, detail="Only image files allowed")

    filename = f"teacher_{teacher_id}_{uuid.uuid4().hex[:8]}{ext}"
    filepath = os.path.join("uploads", filename)
    with open(filepath, "wb") as f:
        content = file.file.read()
        if len(content) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="File too large (max 5MB)")
        f.write(content)

    db_teacher.photo_url = f"/uploads/{filename}"
    db.commit()
    return {"photo_url": db_teacher.photo_url}
