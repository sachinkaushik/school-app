import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import SchoolImage
from ..schemas import SchoolImageCreate, SchoolImageResponse
from .auth import verify_admin

router = APIRouter()


@router.get("/images", response_model=list[SchoolImageResponse])
def get_school_images(db: Session = Depends(get_db)):
    return db.query(SchoolImage).order_by(SchoolImage.created_at.desc()).all()


@router.post("/images", response_model=SchoolImageResponse, status_code=201)
def add_school_image(image: SchoolImageCreate, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_image = SchoolImage(title=image.title, image_url=image.image_url)
    db.add(db_image)
    db.commit()
    db.refresh(db_image)
    return db_image


@router.post("/images/upload")
def upload_school_image(title: str = "School Image", file: UploadFile = File(...), db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
        raise HTTPException(status_code=400, detail="Only image files allowed")

    filename = f"school_{uuid.uuid4().hex[:8]}{ext}"
    filepath = os.path.join("uploads", filename)
    with open(filepath, "wb") as f:
        content = file.file.read()
        if len(content) > 10 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="File too large (max 10MB)")
        f.write(content)

    db_image = SchoolImage(title=title, image_url=f"/uploads/{filename}")
    db.add(db_image)
    db.commit()
    db.refresh(db_image)
    return {"id": db_image.id, "title": db_image.title, "image_url": db_image.image_url}


@router.put("/images/{image_id}", response_model=SchoolImageResponse)
def update_school_image(image_id: int, image: SchoolImageCreate, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_image = db.query(SchoolImage).filter(SchoolImage.id == image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    db_image.title = image.title
    db_image.image_url = image.image_url
    db.commit()
    db.refresh(db_image)
    return db_image


@router.delete("/images/{image_id}")
def delete_school_image(image_id: int, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    db_image = db.query(SchoolImage).filter(SchoolImage.id == image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    db.delete(db_image)
    db.commit()
    return {"message": "Image deleted successfully"}


@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    from ..models import Student, Teacher
    student_count = db.query(Student).count()
    teacher_count = db.query(Teacher).count()
    images = db.query(SchoolImage).order_by(SchoolImage.created_at.desc()).limit(5).all()
    return {
        "student_count": student_count,
        "teacher_count": teacher_count,
        "recent_images": [{"id": i.id, "title": i.title, "image_url": i.image_url} for i in images],
    }
