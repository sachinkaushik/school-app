from sqlalchemy import Column, Integer, String, Text, Date, Numeric, ForeignKey, JSON, DateTime
from sqlalchemy.sql import func
from .database import Base


class SchoolImage(Base):
    __tablename__ = "school_images"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    image_url = Column(String(500), nullable=False)
    created_at = Column(DateTime, server_default=func.now())


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    photo_url = Column(String(500))
    contact = Column(String(20), nullable=False)
    class_ = Column("class", String(50), nullable=False)
    roll_number = Column(String(50), unique=True, nullable=False)
    parent_name = Column(String(200))
    address = Column(Text)
    date_of_birth = Column(Date)
    admission_date = Column(Date, server_default=func.current_date())
    created_at = Column(DateTime, server_default=func.now())


class Teacher(Base):
    __tablename__ = "teachers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    photo_url = Column(String(500))
    contact = Column(String(20), nullable=False)
    subject = Column(String(100), nullable=False)
    qualification = Column(String(200))
    experience_years = Column(Integer, default=0)
    joining_date = Column(Date, server_default=func.current_date())
    created_at = Column(DateTime, server_default=func.now())


class ReportCard(Base):
    __tablename__ = "report_cards"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"))
    term = Column(String(50), nullable=False)
    academic_year = Column(String(20), nullable=False)
    subjects = Column(JSON, nullable=False)
    total_marks = Column(Integer)
    percentage = Column(Numeric(5, 2))
    grade = Column(String(5))
    remarks = Column(Text)
    created_at = Column(DateTime, server_default=func.now())


class SmsLog(Base):
    __tablename__ = "sms_logs"

    id = Column(Integer, primary_key=True, index=True)
    teacher_id = Column(Integer, ForeignKey("teachers.id"))
    student_id = Column(Integer, ForeignKey("students.id"))
    message = Column(Text, nullable=False)
    sent_at = Column(DateTime, server_default=func.now())
    status = Column(String(20), default="sent")
