import { useState, useEffect } from 'react';
import { Users, UserCheck, Image, GraduationCap } from 'lucide-react';
import { adminApi } from '../services/api';

function Home() {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    adminApi.getDashboard().then(res => setDashboard(res.data)).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 mb-8 text-white">
        <div className="flex items-center space-x-4 mb-4">
          <GraduationCap className="h-12 w-12 text-yellow-300" />
          <div>
            <h1 className="text-3xl font-bold">Welcome to Prathmik Vidyalaya</h1>
            <p className="text-blue-100 mt-1">सब पढ़ें, सब बढ़ें (Sab Padhe, Sab Badhe)</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Students</p>
              <p className="text-3xl font-bold text-gray-800">{dashboard?.student_count || 0}</p>
            </div>
            <Users className="h-12 w-12 text-blue-500 opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Teachers</p>
              <p className="text-3xl font-bold text-gray-800">{dashboard?.teacher_count || 0}</p>
            </div>
            <UserCheck className="h-12 w-12 text-green-500 opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Gallery Images</p>
              <p className="text-3xl font-bold text-gray-800">{dashboard?.recent_images?.length || 0}</p>
            </div>
            <Image className="h-12 w-12 text-purple-500 opacity-50" />
          </div>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">School Gallery</h2>
        {dashboard?.recent_images?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {dashboard.recent_images.map(img => (
              <div key={img.id} className="relative group overflow-hidden rounded-lg">
                <img
                  src={img.image_url}
                  alt={img.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/400x200?text=School+Image'; }}
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                  <p className="text-white text-sm font-medium">{img.title}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No images uploaded yet. Go to Admin panel to add images.</p>
        )}
      </div>
    </div>
  );
}

export default Home;
