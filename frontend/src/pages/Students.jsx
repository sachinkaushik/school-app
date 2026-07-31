import { useState, useEffect } from 'react';
import { Users, Plus, Edit2, Trash2, X, Download, Phone, Eye, CreditCard, FileText } from 'lucide-react';
import { studentsApi, reportsApi } from '../services/api';

function Students() {
  const [students, setStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState({ name: '', contact: '', class_: '', roll_number: '', parent_name: '', address: '', date_of_birth: '' });
  const [isAdmin, setIsAdmin] = useState(!!sessionStorage.getItem('admin_token'));
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [reports, setReports] = useState([]);

  useEffect(() => {
    loadStudents();
    const checkAuth = () => setIsAdmin(!!sessionStorage.getItem('admin_token'));
    window.addEventListener('storage', checkAuth);
    window.addEventListener('focus', checkAuth);
    return () => { window.removeEventListener('storage', checkAuth); window.removeEventListener('focus', checkAuth); };
  }, []);

  const loadStudents = () => {
    studentsApi.getAll().then(res => setStudents(res.data)).catch(() => {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { ...form };
    const photo = data._photo;
    delete data._photo;
    if (!data.date_of_birth) delete data.date_of_birth;
    if (editingStudent) {
      await studentsApi.update(editingStudent.id, data);
    } else {
      const res = await studentsApi.create(data);
      if (photo && res.data?.id) {
        const fakeEvent = { target: { files: [photo] } };
        await handlePhotoUpload(res.data.id, fakeEvent);
      }
    }
    setShowForm(false);
    setEditingStudent(null);
    setForm({ name: '', contact: '', class_: '', roll_number: '', parent_name: '', address: '', date_of_birth: '' });
    loadStudents();
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setForm({
      name: student.name,
      contact: student.contact,
      class_: student.class_,
      roll_number: student.roll_number,
      parent_name: student.parent_name || '',
      address: student.address || '',
      date_of_birth: student.date_of_birth || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this student?')) {
      await studentsApi.delete(id);
      loadStudents();
    }
  };

  const handleViewIdCard = async (studentId) => {
    const res = await reportsApi.downloadIdCard(studentId);
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    window.open(url, '_blank');
  };

  const handleDownloadIdCard = async (studentId) => {
    const res = await reportsApi.downloadIdCard(studentId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = `id_card_${studentId}.pdf`;
    link.click();
  };

  const handleViewReports = async (studentId) => {
    setSelectedStudent(studentId);
    try {
      const res = await reportsApi.getStudentReports(studentId);
      setReports(res.data);
    } catch { setReports([]); }
  };

  const handleViewReport = async (reportId) => {
    const res = await reportsApi.downloadReportPdf(reportId);
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    window.open(url, '_blank');
  };

  const handleDownloadReport = async (reportId) => {
    const res = await reportsApi.downloadReportPdf(reportId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_card_${reportId}.pdf`;
    a.click();
  };

  const handlePhotoUpload = async (studentId, e) => {
    const file = e.target.files[0];
    if (file) {
      await studentsApi.uploadPhoto(studentId, file);
      loadStudents();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Users className="h-8 w-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-800">Students</h1>
          <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">{students.length}</span>
        </div>
        {isAdmin && <button
          onClick={() => { setShowForm(true); setEditingStudent(null); setForm({ name: '', contact: '', class_: '', roll_number: '', parent_name: '', address: '', date_of_birth: '' }); }}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Student</span>
        </button>}
      </div>

      {/* Student Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {students.map(student => (
          <div key={student.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img
                    src={student.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=random&size=80`}
                    alt={student.name}
                    className="w-14 h-14 rounded-full border-2 border-white object-cover"
                  />
                  {isAdmin && <label className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 cursor-pointer shadow-md hover:bg-gray-100">
                    <Edit2 className="h-3 w-3 text-gray-600" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(student.id, e)} />
                  </label>}
                </div>
                <div className="text-white">
                  <h3 className="font-semibold text-lg">{student.name}</h3>
                  <p className="text-blue-100 text-sm">Roll: {student.roll_number}</p>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-2 text-sm text-gray-600">
                <p><span className="font-medium">Class:</span> {student.class_}</p>
                <p className="flex items-center space-x-1"><Phone className="h-3 w-3" /><span>{student.contact}</span></p>
                {student.parent_name && <p><span className="font-medium">Parent:</span> {student.parent_name}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t">
                {isAdmin && <>
                <button onClick={() => handleViewIdCard(student.id)} className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-xs font-medium" title="View ID Card">
                  <Eye className="h-3.5 w-3.5" /><CreditCard className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => handleDownloadIdCard(student.id)} className="flex items-center space-x-1 text-green-600 hover:text-green-700 text-xs font-medium" title="Download ID Card">
                  <Download className="h-3.5 w-3.5" /><CreditCard className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => handleViewReports(student.id)} className="flex items-center space-x-1 text-orange-600 hover:text-orange-700 text-xs font-medium" title="View Report Cards">
                  <FileText className="h-3.5 w-3.5" /><span>Reports</span>
                </button>
                </>}
                <div className="ml-auto flex space-x-2">
                  {isAdmin && <>
                  <button onClick={() => handleEdit(student)} className="text-blue-600 hover:text-blue-700"><Edit2 className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(student.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                  </>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {students.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <Users className="h-16 w-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No students found. Add your first student!</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-bold">{editingStudent ? 'Edit Student' : 'Add New Student'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact *</label>
                <input type="tel" required pattern="\d{10,15}" value={form.contact} onChange={e => setForm({...form, contact: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Class *</label>
                  <input type="text" required value={form.class_} onChange={e => setForm({...form, class_: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number *</label>
                  <input type="text" required value={form.roll_number} onChange={e => setForm({...form, roll_number: e.target.value})} disabled={!!editingStudent} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Parent Name</label>
                <input type="text" value={form.parent_name} onChange={e => setForm({...form, parent_name: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                <input type="date" value={form.date_of_birth} onChange={e => setForm({...form, date_of_birth: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" rows="2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Photo</label>
                <input type="file" accept="image/*" onChange={(e) => { if (editingStudent && e.target.files[0]) { handlePhotoUpload(editingStudent.id, e); } else { setForm({...form, _photo: e.target.files[0]}); } }} className="w-full px-3 py-2 border rounded-lg text-sm file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 file:font-medium hover:file:bg-blue-100" />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium transition-colors">
                {editingStudent ? 'Update Student' : 'Add Student'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reports Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-bold flex items-center space-x-2">
                <FileText className="h-5 w-5 text-orange-600" />
                <span>Report Cards - {students.find(s => s.id === selectedStudent)?.name}</span>
              </h2>
              <button onClick={() => { setSelectedStudent(null); setReports([]); }} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-4">
              {reports.length > 0 ? (
                <div className="space-y-3">
                  {reports.map(r => (
                    <div key={r.id} className="p-3 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-sm">{r.term} &middot; {r.academic_year}</p>
                        <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">Grade {r.grade}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">Percentage: {r.percentage}% &middot; Total: {r.total_marks}</p>
                      <div className="flex space-x-2">
                        <button onClick={() => handleViewReport(r.id)} className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-xs font-medium bg-blue-50 px-2 py-1 rounded">
                          <Eye className="h-3.5 w-3.5" /><span>View</span>
                        </button>
                        <button onClick={() => handleDownloadReport(r.id)} className="flex items-center space-x-1 text-green-600 hover:text-green-700 text-xs font-medium bg-green-50 px-2 py-1 rounded">
                          <Download className="h-3.5 w-3.5" /><span>Download</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-6">No report cards found for this student.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Students;
