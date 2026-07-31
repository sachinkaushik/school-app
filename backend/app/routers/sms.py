import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Teacher, Student, SmsLog
from ..schemas import SmsRequest

router = APIRouter()


@router.post("/send")
def send_sms(request: SmsRequest, db: Session = Depends(get_db)):
    teacher = db.query(Teacher).filter(Teacher.id == request.teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")

    student = db.query(Student).filter(Student.id == request.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # In production, integrate with an SMS gateway (Twilio, MSG91, etc.)
    # For demo, we log the SMS
    sms_log = SmsLog(
        teacher_id=request.teacher_id,
        student_id=request.student_id,
        message=request.message,
        status="sent",
    )
    db.add(sms_log)
    db.commit()

    return {
        "status": "sent",
        "message": f"SMS sent to {student.name} ({student.contact})",
        "content": request.message,
    }


@router.get("/logs")
def get_sms_logs(db: Session = Depends(get_db)):
    logs = db.query(SmsLog).order_by(SmsLog.sent_at.desc()).limit(50).all()
    result = []
    for log in logs:
        teacher = db.query(Teacher).filter(Teacher.id == log.teacher_id).first()
        student = db.query(Student).filter(Student.id == log.student_id).first()
        result.append({
            "id": log.id,
            "teacher_name": teacher.name if teacher else "Unknown",
            "student_name": student.name if student else "Unknown",
            "student_contact": student.contact if student else "",
            "message": log.message,
            "sent_at": str(log.sent_at),
            "status": log.status,
        })
    return result
