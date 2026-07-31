import { useState, useEffect } from 'react';
import { MessageSquare, Send, Clock, Lock } from 'lucide-react';
import { teachersApi, studentsApi, smsApi } from '../services/api';

function SendSms() {
  const isAdmin = !!sessionStorage.getItem('admin_token');
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({ teacher_id: '', student_id: '', message: '' });
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    teachersApi.getAll().then(res => setTeachers(res.data)).catch(() => {});
    studentsApi.getAll().then(res => setStudents(res.data)).catch(() => {});
    smsApi.getLogs().then(res => setLogs(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setSuccess('');
    try {
      const res = await smsApi.send({
        teacher_id: parseInt(form.teacher_id),
        student_id: parseInt(form.student_id),
        message: form.message,
      });
      setSuccess(res.data.message);
      setForm({ ...form, message: '' });
      smsApi.getLogs().then(res => setLogs(res.data));
    } catch (err) {
      alert('Failed to send SMS');
    }
    setSending(false);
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
      <div className="flex items-center space-x-3 mb-6">
        <MessageSquare className="h-8 w-8 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-800">Send SMS</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Send Form */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold mb-4">Compose Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">From (Teacher) *</label>
              <select required value={form.teacher_id} onChange={e => setForm({...form, teacher_id: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                <option value="">Select teacher</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name} - {t.subject}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">To (Student) *</label>
              <select required value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                <option value="">Select student</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name} - {s.class_} ({s.contact})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
              <textarea
                required
                maxLength={500}
                rows={4}
                value={form.message}
                onChange={e => setForm({...form, message: e.target.value})}
                placeholder="Type your message here..."
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-xs text-gray-400 mt-1">{form.message.length}/500</p>
            </div>
            <button
              type="submit"
              disabled={sending}
              className="w-full flex items-center justify-center space-x-2 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium transition-colors"
            >
              <Send className="h-4 w-4" />
              <span>{sending ? 'Sending...' : 'Send SMS'}</span>
            </button>
          </form>
          {success && (
            <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">{success}</div>
          )}
        </div>

        {/* SMS Logs */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center space-x-2">
            <Clock className="h-5 w-5 text-gray-400" />
            <span>Recent Messages</span>
          </h2>
          {logs.length > 0 ? (
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {logs.map(log => (
                <div key={log.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-indigo-600">{log.teacher_name}</span>
                    <span className="text-xs text-gray-400">{new Date(log.sent_at).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-gray-500 mb-1">To: {log.student_name} ({log.student_contact})</p>
                  <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">{log.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No messages sent yet.</p>
          )}
        </div>
      </div>
      </div>
      )}
    </div>
  );
}

export default SendSms;
