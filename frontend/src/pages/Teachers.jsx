import { useState, useEffect } from 'react';
import { UserCheck, Plus, Edit2, Trash2, X, Phone, BookOpen } from 'lucide-react';
import { teachersApi } from '../services/api';

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [form, setForm] = useState({ name: '', contact: '', subject: '', qualification: '', experience_years: 0 });
  const [isAdmin, setIsAdmin] = useState(!!sessionStorage.getItem('admin_token'));

  useEffect(() => {
    loadTeachers();
    const checkAuth = () => setIsAdmin(!!sessionStorage.getItem('admin_token'));
    window.addEventListener('storage', checkAuth);
    window.addEventListener('focus', checkAuth);
    return () => { window.removeEventListener('storage', checkAuth); window.removeEventListener('focus', checkAuth); };
  }, []);

  const loadTeachers = () => {
    teachersApi.getAll().then(res => setTeachers(res.data)).catch(() => {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingTeacher) {
      await teachersApi.update(editingTeacher.id, form);
    } else {
      await teachersApi.create(form);
    }
    setShowForm(false);
    setEditingTeacher(null);
    setForm({ name: '', contact: '', subject: '', qualification: '', experience_years: 0 });
    loadTeachers();
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setForm({
      name: teacher.name,
      contact: teacher.contact,
      subject: teacher.subject,
      qualification: teacher.qualification || '',
      experience_years: teacher.experience_years || 0,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this teacher?')) {
      await teachersApi.delete(id);
      loadTeachers();
    }
  };

  const handlePhotoUpload = async (teacherId, e) => {
    const file = e.target.files[0];
    if (file) {
      await teachersApi.uploadPhoto(teacherId, file);
      loadTeachers();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <UserCheck className="h-8 w-8 text-green-600" />
          <h1 className="text-2xl font-bold text-gray-800">Teachers</h1>
          <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">{teachers.length}</span>
        </div>
        {isAdmin && <button
          onClick={() => { setShowForm(true); setEditingTeacher(null); setForm({ name: '', contact: '', subject: '', qualification: '', experience_years: 0 }); }}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Teacher</span>
        </button>}
      </div>

      {/* Teacher Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teachers.map(teacher => (
          <div key={teacher.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-4">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img
                    src={teacher.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.name)}&background=random&size=80`}
                    alt={teacher.name}
                    className="w-14 h-14 rounded-full border-2 border-white object-cover"
                  />
                  {isAdmin && <label className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 cursor-pointer shadow-md hover:bg-gray-100">
                    <Edit2 className="h-3 w-3 text-gray-600" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(teacher.id, e)} />
                  </label>}
                </div>
                <div className="text-white">
                  <h3 className="font-semibold text-lg">{teacher.name}</h3>
                  <p className="text-green-100 text-sm flex items-center space-x-1">
                    <BookOpen className="h-3 w-3" /><span>{teacher.subject}</span>
                  </p>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-2 text-sm text-gray-600">
                <p className="flex items-center space-x-1"><Phone className="h-3 w-3" /><span>{teacher.contact}</span></p>
                {teacher.qualification && <p><span className="font-medium">Qualification:</span> {teacher.qualification}</p>}
                <p><span className="font-medium">Experience:</span> {teacher.experience_years} years</p>
              </div>
              <div className="flex items-center justify-end mt-4 pt-3 border-t space-x-2">
                {isAdmin && <>
                <button onClick={() => handleEdit(teacher)} className="text-blue-600 hover:text-blue-700"><Edit2 className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(teacher.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                </>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {teachers.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <UserCheck className="h-16 w-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No teachers found. Add your first teacher!</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-bold">{editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact *</label>
                <input type="tel" required pattern="\d{10,15}" value={form.contact} onChange={e => setForm({...form, contact: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                <input type="text" required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
                <input type="text" value={form.qualification} onChange={e => setForm({...form, qualification: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
                <input type="number" min="0" value={form.experience_years} onChange={e => setForm({...form, experience_years: parseInt(e.target.value) || 0})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500" />
              </div>
              <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-medium transition-colors">
                {editingTeacher ? 'Update Teacher' : 'Add Teacher'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Teachers;
