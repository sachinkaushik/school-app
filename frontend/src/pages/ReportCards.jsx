import { useState, useEffect } from 'react';
import { FileText, Plus, Download, X, Lock } from 'lucide-react';
import { studentsApi, reportsApi } from '../services/api';

function ReportCards() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [reports, setReports] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const isAdmin = !!sessionStorage.getItem('admin_token');
  const [form, setForm] = useState({
    student_id: '',
    term: '',
    academic_year: '2024-2025',
    remarks: '',
    subjects: [{ name: '', marks: 0, max_marks: 100 }],
  });

  useEffect(() => {
    studentsApi.getAll().then(res => setStudents(res.data)).catch(() => {});
  }, []);

  const loadReports = async (studentId) => {
    setSelectedStudent(studentId);
    const res = await reportsApi.getStudentReports(studentId);
    setReports(res.data);
  };

  const addSubject = () => {
    setForm({ ...form, subjects: [...form.subjects, { name: '', marks: 0, max_marks: 100 }] });
  };

  const updateSubject = (index, field, value) => {
    const subjects = [...form.subjects];
    subjects[index][field] = field === 'name' ? value : parseInt(value) || 0;
    setForm({ ...form, subjects });
  };

  const removeSubject = (index) => {
    const subjects = form.subjects.filter((_, i) => i !== index);
    setForm({ ...form, subjects });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await reportsApi.createReport({
      student_id: parseInt(form.student_id),
      term: form.term,
      academic_year: form.academic_year,
      subjects: form.subjects,
      remarks: form.remarks,
    });
    setShowForm(false);
    if (selectedStudent) loadReports(selectedStudent);
    setForm({ student_id: '', term: '', academic_year: '2024-2025', remarks: '', subjects: [{ name: '', marks: 0, max_marks: 100 }] });
  };

  const handleDownload = async (reportId) => {
    const res = await reportsApi.downloadReportPdf(reportId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = `report_card_${reportId}.pdf`;
    link.click();
  };

  return (
    <div>
      {!isAdmin ? (
        <div className="text-center py-16">
          <Lock className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg text-gray-500">Admin access required.</p>
          <p className="text-sm text-gray-400 mt-1">Please login from the Admin panel first.</p>
        </div>
      ) : (
      <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <FileText className="h-8 w-8 text-orange-600" />
          <h1 className="text-2xl font-bold text-gray-800">Report Cards</h1>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center space-x-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Create Report</span>
        </button>
      </div>

      {/* Student Selector */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-lg font-bold mb-3">Select Student</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {students.map(s => (
            <button
              key={s.id}
              onClick={() => loadReports(s.id)}
              className={`p-3 rounded-lg border text-sm text-left transition-colors ${
                selectedStudent === s.id ? 'bg-orange-50 border-orange-500 text-orange-700' : 'hover:bg-gray-50'
              }`}
            >
              <p className="font-medium">{s.name}</p>
              <p className="text-gray-500 text-xs">{s.class_} - {s.roll_number}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Reports List */}
      {selectedStudent && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold mb-4">Report Cards</h2>
          {reports.length > 0 ? (
            <div className="space-y-3">
              {reports.map(report => (
                <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div>
                    <p className="font-medium">{report.term} - {report.academic_year}</p>
                    <p className="text-sm text-gray-500">
                      Grade: <span className="font-bold text-orange-600">{report.grade}</span> | 
                      Percentage: {report.percentage}% | 
                      Total: {report.total_marks}
                    </p>
                  </div>
                  <button onClick={() => handleDownload(report.id)} className="flex items-center space-x-1 bg-orange-100 text-orange-700 px-3 py-2 rounded-lg hover:bg-orange-200">
                    <Download className="h-4 w-4" /><span>PDF</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-6">No report cards found for this student.</p>
          )}
        </div>
      )}

      {/* Create Report Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-bold">Create Report Card</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student *</label>
                <select required value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="">Select student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.roll_number})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Term *</label>
                  <select required value={form.term} onChange={e => setForm({...form, term: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                    <option value="">Select</option>
                    <option value="First Term">First Term</option>
                    <option value="Mid Term">Mid Term</option>
                    <option value="Final">Final</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year *</label>
                  <input type="text" required value={form.academic_year} onChange={e => setForm({...form, academic_year: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Subjects</label>
                  <button type="button" onClick={addSubject} className="text-sm text-orange-600 hover:text-orange-700">+ Add Subject</button>
                </div>
                {form.subjects.map((subj, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input type="text" placeholder="Subject" value={subj.name} onChange={e => updateSubject(i, 'name', e.target.value)} className="flex-1 px-2 py-1 border rounded text-sm" required />
                    <input type="number" placeholder="Marks" value={subj.marks} onChange={e => updateSubject(i, 'marks', e.target.value)} className="w-20 px-2 py-1 border rounded text-sm" min="0" />
                    <input type="number" placeholder="Max" value={subj.max_marks} onChange={e => updateSubject(i, 'max_marks', e.target.value)} className="w-20 px-2 py-1 border rounded text-sm" min="1" />
                    {form.subjects.length > 1 && (
                      <button type="button" onClick={() => removeSubject(i)} className="text-red-500 text-sm">✕</button>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                <textarea value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} className="w-full px-3 py-2 border rounded-lg" rows="2" />
              </div>
              <button type="submit" className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 font-medium">Create Report Card</button>
            </form>
          </div>
        </div>
      )}
    </div>
      )}
    </div>
  );
}

export default ReportCards;
