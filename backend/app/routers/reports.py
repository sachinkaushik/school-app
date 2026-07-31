import io
import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from reportlab.lib.pagesizes import A4, letter
from reportlab.lib.units import inch, cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from ..database import get_db
from ..models import Student, ReportCard
from ..schemas import ReportCardCreate, ReportCardResponse
from .auth import verify_admin

router = APIRouter()


@router.post("/report-card", response_model=ReportCardResponse, status_code=201)
def create_report_card(report: ReportCardCreate, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    student = db.query(Student).filter(Student.id == report.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    total = sum(s.get("marks", 0) for s in report.subjects)
    max_marks = sum(s.get("max_marks", 100) for s in report.subjects)
    percentage = (total / max_marks * 100) if max_marks > 0 else 0

    if percentage >= 90:
        grade = "A+"
    elif percentage >= 80:
        grade = "A"
    elif percentage >= 70:
        grade = "B+"
    elif percentage >= 60:
        grade = "B"
    elif percentage >= 50:
        grade = "C"
    else:
        grade = "F"

    db_report = ReportCard(
        student_id=report.student_id,
        term=report.term,
        academic_year=report.academic_year,
        subjects=report.subjects,
        total_marks=total,
        percentage=round(percentage, 2),
        grade=grade,
        remarks=report.remarks,
    )
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    return db_report


@router.get("/report-card/{student_id}", response_model=list[ReportCardResponse])
def get_student_reports(student_id: int, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    reports = db.query(ReportCard).filter(ReportCard.student_id == student_id).all()
    return reports


@router.get("/report-card/{report_id}/pdf")
def download_report_card_pdf(report_id: int, view: bool = False, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    report = db.query(ReportCard).filter(ReportCard.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report card not found")

    student = db.query(Student).filter(Student.id == report.student_id).first()

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=1*cm, bottomMargin=1*cm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("Title", parent=styles["Title"], fontSize=20, textColor=colors.darkblue)
    center_style = ParagraphStyle("Center", parent=styles["Normal"], alignment=TA_CENTER)

    elements = []
    elements.append(Paragraph("Prathmik Vidyalaya, Village Meharwani", title_style))
    elements.append(Paragraph("Academic Report Card", center_style))
    elements.append(Spacer(1, 20))

    info_data = [
        ["Student Name:", student.name, "Class:", student.class_],
        ["Roll Number:", student.roll_number, "Term:", report.term],
        ["Academic Year:", report.academic_year, "Grade:", report.grade],
    ]
    info_table = Table(info_data, colWidths=[100, 150, 80, 150])
    info_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    elements.append(info_table)
    elements.append(Spacer(1, 20))

    table_data = [["Subject", "Marks Obtained", "Max Marks", "Percentage"]]
    for subj in report.subjects:
        marks = subj.get("marks", 0)
        max_m = subj.get("max_marks", 100)
        pct = f"{(marks/max_m*100):.1f}%" if max_m > 0 else "0%"
        table_data.append([subj.get("name", ""), str(marks), str(max_m), pct])

    table_data.append(["Total", str(report.total_marks), str(sum(s.get("max_marks", 100) for s in report.subjects)), f"{report.percentage}%"])

    marks_table = Table(table_data, colWidths=[150, 100, 80, 80])
    marks_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.darkblue),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("ALIGN", (1, 0), (-1, -1), "CENTER"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("ROWBACKGROUNDS", (0, 1), (-1, -2), [colors.white, colors.lightblue]),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
    ]))
    elements.append(marks_table)
    elements.append(Spacer(1, 20))

    if report.remarks:
        elements.append(Paragraph(f"<b>Remarks:</b> {report.remarks}", styles["Normal"]))

    doc.build(elements)
    buffer.seek(0)

    disposition = "inline" if view else "attachment"
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"{disposition}; filename=report_card_{student.roll_number}.pdf"},
    )


@router.get("/id-card/{student_id}/pdf")
def download_id_card_pdf(student_id: int, view: bool = False, db: Session = Depends(get_db), _user: str = Depends(verify_admin)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=(3.5*inch, 2.25*inch), topMargin=0.2*inch, bottomMargin=0.2*inch, leftMargin=0.3*inch, rightMargin=0.3*inch)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("CardTitle", parent=styles["Title"], fontSize=11, textColor=colors.white, spaceAfter=4)
    info_style = ParagraphStyle("CardInfo", parent=styles["Normal"], fontSize=8, spaceAfter=2)

    elements = []

    header_data = [["PRATHMIK VIDYALAYA\nVillage Meharwani"]]
    header_table = Table(header_data, colWidths=[2.9*inch])
    header_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.darkblue),
        ("TEXTCOLOR", (0, 0), (-1, -1), colors.white),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 11),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 8))

    info_elements = []
    info_elements.append(Paragraph(f"<b>Name:</b> {student.name}", info_style))
    info_elements.append(Paragraph(f"<b>Class:</b> {student.class_}", info_style))
    info_elements.append(Paragraph(f"<b>Roll No:</b> {student.roll_number}", info_style))
    info_elements.append(Paragraph(f"<b>Contact:</b> {student.contact}", info_style))
    if student.parent_name:
        info_elements.append(Paragraph(f"<b>Parent:</b> {student.parent_name}", info_style))

    photo_path = None
    if student.photo_url:
        fp = student.photo_url.lstrip("/")
        if os.path.exists(fp):
            photo_path = fp

    if photo_path:
        img = Image(photo_path, width=0.7*inch, height=0.85*inch)
        info_table = Table([[info_elements, img]], colWidths=[2.0*inch, 0.9*inch])
        info_table.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("ALIGN", (1, 0), (1, 0), "CENTER"),
        ]))
        elements.append(info_table)
    else:
        for el in info_elements:
            elements.append(el)

    doc.build(elements)
    buffer.seek(0)

    disposition = "inline" if view else "attachment"
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"{disposition}; filename=id_card_{student.roll_number}.pdf"},
    )
