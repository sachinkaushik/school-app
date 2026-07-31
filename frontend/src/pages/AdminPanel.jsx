import { useState, useEffect } from 'react';
import { Settings, Upload, Trash2, Image, Users, UserCheck, Lock, LogOut, Download, FileText, CreditCard, Plus, X, Eye } from 'lucide-react';
import { adminApi, authApi, studentsApi, reportsApi } from '../services/api';

function AdminPanel() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [images, setImages] = useState([]);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [students, setStudents] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportForm, setReportForm] = useState({
    student_id: '', term: '', academic_year: '2024-2025', remarks: '',
    subjects: [{ name: '', marks: 0, max_marks: 100 }],
  });

  useEffect(() => {
    const token = sessionStorage.getItem('admin_token');
    if (token) {
      authApi.verify().then(() => {
        setIsLoggedIn(true);
        loadData();
      }).catch(() => {
        sessionStorage.removeItem('admin_token');
        window.dispatchEvent(new Event('storage'));
      }).finally(() => setChecking(false));
    } else {
      setChecking(false);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await authApi.login(loginForm.username, loginForm.password);
      sessionStorage.setItem('admin_token', res.data.token);
      window.dispatchEvent(new Event('storage'));
      setIsLoggedIn(true);
      loadData();
    } catch {
      setLoginError('Invalid username or password');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_token');
    window.dispatchEvent(new Event('storage'));
    setIsLoggedIn(false);
    setLoginForm({ username: '', password: '' });
  };

  const loadData = () => {
    adminApi.getImages().then(res => setImages(res.data)).catch(() => {});
    adminApi.getDashboard().then(res => setDashboard(res.data)).catch(() => {});
    studentsApi.getAll().then(res => setStudents(res.data)).catch(() => {});
  };

  const loadReports = async (studentId) => {
    setSelectedStudent(studentId);
    try {
      const res = await reportsApi.getStudentReports(studentId);
      setReports(res.data);
    } catch { setReports([]); }
  };

  const handleDownloadIdCard = async (studentId) => {
    const res = await reportsApi.downloadIdCard(studentId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `id_card_${studentId}.pdf`;
    a.click();
  };

  const handleViewIdCard = async (studentId) => {
    const res = await reportsApi.downloadIdCard(studentId);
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

  const handleViewReport = async (reportId) => {
    const res = await reportsApi.downloadReportPdf(reportId);
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    window.open(url, '_blank');
  };

  const addSubject = () => {
    setReportForm({ ...reportForm, subjects: [...reportForm.subjects, { name: '', marks: 0, max_marks: 100 }] });
  };
  const updateSubject = (i, field, value) => {
    const subjects = [...reportForm.subjects];
    subjects[i][field] = field === 'name' ? value : parseInt(value) || 0;
    setReportForm({ ...reportForm, subjects });
  };
  const removeSubject = (i) => {
    setReportForm({ ...reportForm, subjects: reportForm.subjects.filter((_, idx) => idx !== i) });
  };

  const handleCreateReport = async (e) => {
    e.preventDefault();
    await reportsApi.createReport({
      student_id: parseInt(reportForm.student_id),
      term: reportForm.term,
      academic_year: reportForm.academic_year,
      subjects: reportForm.subjects,
      remarks: reportForm.remarks,
    });
    setShowReportForm(false);
    setReportForm({ student_id: '', term: '', academic_year: '2024-2025', remarks: '', subjects: [{ name: '', marks: 0, max_marks: 100 }] });
    if (selectedStudent) loadReports(selectedStudent);
  };

  if (checking) return <div className="text-center py-16 text-gray-500">Verifying...</div>;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setUploading(true);
    try {
      await adminApi.uploadImage(title, file);
      setTitle('');
      setFile(null);
      loadData();
    } catch (err) {
      alert('Upload failed');
    }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this image?')) {
      await adminApi.deleteImage(id);
      loadData();
    }
  };

  return (
    <div>
      {!isLoggedIn ? (
        /* Login Form */
        <div className="max-w-md mx-auto mt-16">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex flex-col items-center mb-6">
              <div className="bg-purple-100 p-3 rounded-full mb-3">
                <Lock className="h-8 w-8 text-purple-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-800">Admin Login</h2>
              <p className="text-sm text-gray-500 mt-1">Enter credentials to access admin panel</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input type="text" required value={loginForm.username} onChange={e => setLoginForm({...loginForm, username: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500" placeholder="admin" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input type="password" required value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500" placeholder="••••••••" />
              </div>
              {loginError && <p className="text-red-500 text-sm">{loginError}</p>}
              <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 font-medium transition-colors">Login</button>
            </form>
          </div>
        </div>
      ) : (
      <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Settings className="h-8 w-8 text-purple-600" />
          <h1 className="text-2xl font-bold text-gray-800">Admin Panel</h1>
        </div>
        <button onClick={handleLogout} className="flex items-center space-x-1 text-gray-500 hover:text-red-600 text-sm">
          <LogOut className="h-4 w-4" /><span>Logout</span>
        </button>
      </div>

      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-4 flex items-center space-x-3">
          <Users className="h-10 w-10 text-blue-500" />
          <div>
            <p className="text-2xl font-bold">{dashboard?.student_count || 0}</p>
            <p className="text-sm text-gray-500">Students</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 flex items-center space-x-3">
          <UserCheck className="h-10 w-10 text-green-500" />
          <div>
            <p className="text-2xl font-bold">{dashboard?.teacher_count || 0}</p>
            <p className="text-sm text-gray-500">Teachers</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 flex items-center space-x-3">
          <Image className="h-10 w-10 text-purple-500" />
          <div>
            <p className="text-2xl font-bold">{images.length}</p>
            <p className="text-sm text-gray-500">Gallery Images</p>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Upload School Image</h2>
        <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            placeholder="Image title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
          <input
            type="file"
            accept="image/*"
            onChange={e => setFile(e.target.files[0])}
            required
            className="px-3 py-2 border rounded-lg"
          />
          <button
            type="submit"
            disabled={uploading}
            className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span>{uploading ? 'Uploading...' : 'Upload'}</span>
          </button>
        </form>
      </div>

      {/* Images Grid */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Gallery Images</h2>
        {images.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {images.map(img => (
              <div key={img.id} className="relative group rounded-lg overflow-hidden border">
                <img
                  src={img.image_url}
                  alt={img.title}
                  className="w-full h-40 object-cover"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/400x200?text=Image'; }}
                />
                <div className="p-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{img.title}</span>
                  <button onClick={() => handleDelete(img.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No images uploaded yet.</p>
        )}
      </div>

      {/* Student ID Cards */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <CreditCard className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-bold text-gray-800">Generate Student ID Cards</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {students.map(s => (
            <div key={s.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-blue-50">
              <div>
                <p className="font-medium text-sm">{s.name}</p>
                <p className="text-xs text-gray-500">{s.class_} &middot; {s.roll_number}</p>
              </div>
              <div className="flex space-x-1">
                <button onClick={() => handleViewIdCard(s.id)} className="flex items-center space-x-1 bg-gray-100 text-gray-700 px-2 py-1.5 rounded-lg hover:bg-gray-200 text-sm" title="View">
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => handleDownloadIdCard(s.id)} className="flex items-center space-x-1 bg-blue-100 text-blue-700 px-2 py-1.5 rounded-lg hover:bg-blue-200 text-sm" title="Download">
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        {students.length === 0 && <p className="text-gray-500 text-center py-4 text-sm">No students found.</p>}
      </div>

      {/* Report Cards */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-orange-600" />
            <h2 className="text-lg font-bold text-gray-800">Report Cards</h2>
          </div>
          <button onClick={() => setShowReportForm(true)} className="flex items-center space-x-1 bg-orange-600 text-white px-3 py-1.5 rounded-lg hover:bg-orange-700 text-sm">
            <Plus className="h-3.5 w-3.5" /><span>Create Report</span>
          </button>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select student to view reports:</label>
          <div className="flex flex-wrap gap-2">
            {students.map(s => (
              <button key={s.id} onClick={() => loadReports(s.id)}
                className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${selectedStudent === s.id ? 'bg-orange-50 border-orange-500 text-orange-700' : 'hover:bg-gray-50'}`}>
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {selectedStudent && (
          reports.length > 0 ? (
            <div className="space-y-2">
              {reports.map(r => (
                <div key={r.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-orange-50">
                  <div>
                    <p className="font-medium text-sm">{r.term} &middot; {r.academic_year}</p>
                    <p className="text-xs text-gray-500">Grade: <span className="font-bold text-orange-600">{r.grade}</span> &middot; {r.percentage}%</p>
                  </div>
                  <div className="flex space-x-1">
                    <button onClick={() => handleViewReport(r.id)} className="flex items-center space-x-1 bg-gray-100 text-gray-700 px-2 py-1.5 rounded-lg hover:bg-gray-200 text-sm" title="View">
                      <Eye className="h-3.5 w-3.5" /><span>View</span>
                    </button>
                    <button onClick={() => handleDownloadReport(r.id)} className="flex items-center space-x-1 bg-orange-100 text-orange-700 px-2 py-1.5 rounded-lg hover:bg-orange-200 text-sm" title="Download">
                      <Download className="h-3.5 w-3.5" /><span>PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-500 text-center py-4 text-sm">No report cards for this student.</p>
        )}
      </div>

      {/* Create Report Modal */}
      {showReportForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-bold">Create Report Card</h2>
              <button onClick={() => setShowReportForm(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleCreateReport} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student *</label>
                <select required value={reportForm.student_id} onChange={e => setReportForm({...reportForm, student_id: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="">Select student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.roll_number})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Term *</label>
                  <select required value={reportForm.term} onChange={e => setReportForm({...reportForm, term: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                    <option value="">Select</option>
                    <option value="First Term">First Term</option>
                    <option value="Mid Term">Mid Term</option>
                    <option value="Final">Final</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year *</label>
                  <input type="text" required value={reportForm.academic_year} onChange={e => setReportForm({...reportForm, academic_year: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Subjects</label>
                  <button type="button" onClick={addSubject} className="text-sm text-orange-600 hover:text-orange-700">+ Add Subject</button>
                </div>
                {reportForm.subjects.map((subj, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input type="text" placeholder="Subject" required value={subj.name} onChange={e => updateSubject(i, 'name', e.target.value)} className="flex-1 px-2 py-1 border rounded text-sm" />
                    <input type="number" placeholder="Marks" value={subj.marks} onChange={e => updateSubject(i, 'marks', e.target.value)} className="w-20 px-2 py-1 border rounded text-sm" min="0" />
                    <input type="number" placeholder="Max" value={subj.max_marks} onChange={e => updateSubject(i, 'max_marks', e.target.value)} className="w-20 px-2 py-1 border rounded text-sm" min="1" />
                    {reportForm.subjects.length > 1 && <button type="button" onClick={() => removeSubject(i)} className="text-red-500 text-sm">✕</button>}
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                <textarea value={reportForm.remarks} onChange={e => setReportForm({...reportForm, remarks: e.target.value})} className="w-full px-3 py-2 border rounded-lg" rows="2" />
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

export default AdminPanel;
