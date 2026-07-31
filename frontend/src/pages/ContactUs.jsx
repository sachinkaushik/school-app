import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import { useState } from 'react';

function ContactUs() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div>
      <div className="bg-gradient-to-r from-teal-600 to-cyan-700 rounded-2xl p-8 mb-8 text-white">
        <h1 className="text-3xl font-bold">Contact Us</h1>
        <p className="text-teal-100 mt-1">We'd love to hear from you. Reach out anytime!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Info Cards */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-md p-5 flex items-start space-x-4">
            <div className="bg-teal-100 p-2.5 rounded-lg"><MapPin className="h-5 w-5 text-teal-600" /></div>
            <div>
              <h3 className="font-semibold text-gray-800">Address</h3>
              <p className="text-sm text-gray-500 mt-1">123 Education Lane, Knowledge City, IN 110001</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-5 flex items-start space-x-4">
            <div className="bg-blue-100 p-2.5 rounded-lg"><Phone className="h-5 w-5 text-blue-600" /></div>
            <div>
              <h3 className="font-semibold text-gray-800">Phone</h3>
              <p className="text-sm text-gray-500 mt-1">+91 98765 43210</p>
              <p className="text-sm text-gray-500">+91 11 2345 6789</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-5 flex items-start space-x-4">
            <div className="bg-purple-100 p-2.5 rounded-lg"><Mail className="h-5 w-5 text-purple-600" /></div>
            <div>
              <h3 className="font-semibold text-gray-800">Email</h3>
              <p className="text-sm text-gray-500 mt-1">info@brightfutureschool.edu</p>
              <p className="text-sm text-gray-500">admissions@brightfutureschool.edu</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-5 flex items-start space-x-4">
            <div className="bg-orange-100 p-2.5 rounded-lg"><Clock className="h-5 w-5 text-orange-600" /></div>
            <div>
              <h3 className="font-semibold text-gray-800">Office Hours</h3>
              <p className="text-sm text-gray-500 mt-1">Mon - Fri: 8:00 AM - 4:00 PM</p>
              <p className="text-sm text-gray-500">Sat: 9:00 AM - 1:00 PM</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Send us a Message</h2>
          {submitted && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">Thank you! Your message has been sent. We'll get back to you soon.</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name *</label>
                <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
              <input type="text" required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500" placeholder="Admission inquiry" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
              <textarea required rows={5} value={form.message} onChange={e => setForm({...form, message: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500" placeholder="Type your message here..." />
            </div>
            <button type="submit" className="flex items-center space-x-2 bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700 font-medium transition-colors">
              <Send className="h-4 w-4" /><span>Send Message</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ContactUs;
