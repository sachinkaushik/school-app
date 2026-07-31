from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date
import re


class SchoolImageCreate(BaseModel):
    title: str
    image_url: str


class SchoolImageResponse(BaseModel):
    id: int
    title: str
    image_url: str

    class Config:
        from_attributes = True


class StudentCreate(BaseModel):
    name: str
    contact: str
    class_: str
    roll_number: str
    parent_name: Optional[str] = None
    address: Optional[str] = None
    date_of_birth: Optional[date] = None

    @field_validator("contact")
    @classmethod
    def validate_contact(cls, v):
        if not re.match(r"^\d{10,15}$", v):
            raise ValueError("Contact must be 10-15 digits")
        return v


class StudentUpdate(BaseModel):
    name: Optional[str] = None
    contact: Optional[str] = None
    class_: Optional[str] = None
    parent_name: Optional[str] = None
    address: Optional[str] = None
    date_of_birth: Optional[date] = None

    @field_validator("contact")
    @classmethod
    def validate_contact(cls, v):
        if v and not re.match(r"^\d{10,15}$", v):
            raise ValueError("Contact must be 10-15 digits")
        return v


class StudentResponse(BaseModel):
    id: int
    name: str
    photo_url: Optional[str] = None
    contact: str
    class_: str
    roll_number: str
    parent_name: Optional[str] = None
    address: Optional[str] = None
    date_of_birth: Optional[date] = None

    class Config:
        from_attributes = True


class TeacherCreate(BaseModel):
    name: str
    contact: str
    subject: str
    qualification: Optional[str] = None
    experience_years: Optional[int] = 0

    @field_validator("contact")
    @classmethod
    def validate_contact(cls, v):
        if not re.match(r"^\d{10,15}$", v):
            raise ValueError("Contact must be 10-15 digits")
        return v


class TeacherUpdate(BaseModel):
    name: Optional[str] = None
    contact: Optional[str] = None
    subject: Optional[str] = None
    qualification: Optional[str] = None
    experience_years: Optional[int] = None

    @field_validator("contact")
    @classmethod
    def validate_contact(cls, v):
        if v and not re.match(r"^\d{10,15}$", v):
            raise ValueError("Contact must be 10-15 digits")
        return v


class TeacherResponse(BaseModel):
    id: int
    name: str
    photo_url: Optional[str] = None
    contact: str
    subject: str
    qualification: Optional[str] = None
    experience_years: Optional[int] = 0

    class Config:
        from_attributes = True


class ReportCardCreate(BaseModel):
    student_id: int
    term: str
    academic_year: str
    subjects: list[dict]
    remarks: Optional[str] = None


class ReportCardResponse(BaseModel):
    id: int
    student_id: int
    term: str
    academic_year: str
    subjects: list[dict]
    total_marks: Optional[int] = None
    percentage: Optional[float] = None
    grade: Optional[str] = None
    remarks: Optional[str] = None

    class Config:
        from_attributes = True


class SmsRequest(BaseModel):
    teacher_id: int
    student_id: int
    message: str

    @field_validator("message")
    @classmethod
    def validate_message(cls, v):
        if len(v.strip()) == 0:
            raise ValueError("Message cannot be empty")
        if len(v) > 500:
            raise ValueError("Message must be under 500 characters")
        return v.strip()
