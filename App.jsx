import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5001/api/students';

function App() {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form State
  const initialFormState = {
    firstName: '',
    lastName: '',
    rollNo: '',
    password: '',
    confirmPassword: '',
    contactNumber: ''
  };
  const [formData, setFormData] = useState(initialFormState);
  
  // App States
  const [isEditing, setIsEditing] = useState(false);
  const [notification, setNotification] = useState({ message: '', type: '' });

  // Fetch all students (with optional search)
  const fetchStudents = async (search = '') => {
    try {
      const url = search ? `${API_URL}?search=${search}` : API_URL;
      const res = await fetch(url);
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      showNotification('Failed to connect to backend server.', 'error');
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Handle Search input
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    fetchStudents(e.target.value);
  };

  // Handle Form changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Temporary Notification Alert
  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification({ message: '', type: '' }), 4000);
  };

  // Submit Form (Create / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Password Confirmation Validation
    if (formData.password !== formData.confirmPassword) {
      showNotification("Passwords do not match!", "error");
      return;
    }

    try {
      const url = isEditing ? `${API_URL}/${formData.rollNo}` : API_URL;
      const method = isEditing ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Operation failed.');
      
      showNotification(isEditing ? 'Student updated successfully.' : 'Student registered successfully.', 'success');
      setFormData(initialFormState);
      setIsEditing(false);
      fetchStudents();
      
    } catch (err) {
      showNotification(err.message, 'error');
    }
  };

  // Set form to edit mode
  const handleEdit = (student) => {
    setFormData({
      firstName: student.firstName,
      lastName: student.lastName,
      rollNo: student.rollNo,
      password: student.password, // Ideally passwords aren't returned or shown, but required for Lab update
      confirmPassword: student.password,
      contactNumber: student.contactNumber
    });
    setIsEditing(true);
  };

  // Delete Record
  const handleDelete = async (rollNo) => {
    if (!window.confirm('Are you certain you want to remove this record?')) return;
    
    try {
      const res = await fetch(`${API_URL}/${rollNo}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete user.');
      
      showNotification('Record deleted successfully.', 'success');
      fetchStudents();
    } catch (err) {
      showNotification(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen p-6 md:p-10 relative">
      {/* Dynamic Notification Component */}
      {notification.message && (
        <div className={`fixed top-5 right-5 z-50 px-6 py-3 rounded-lg shadow-lg font-medium tracking-wide transition-all ${
          notification.type === 'error' ? 'bg-red-100 text-red-600 border border-red-200' : 'bg-green-100 text-green-600 border border-green-200'
        }`}>
          {notification.message}
        </div>
      )}

      <header className="mb-10 text-center md:text-left">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">University Gateway</h1>
        <p className="text-gray-500 mt-2 text-lg">Central Student Management System Dashboard.</p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Col: Registration Form */}
        <div className="lg:col-span-1">
          <div className="glass-panel p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
              {isEditing ? 'Edit Record' : 'Register Student'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">First Name</label>
                  <input type="text" name="firstName" required value={formData.firstName} onChange={handleChange} 
                         className="w-full bg-white/60 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Last Name</label>
                  <input type="text" name="lastName" required value={formData.lastName} onChange={handleChange} 
                         className="w-full bg-white/60 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-400 transition-all" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Roll No / ID</label>
                <input type="text" name="rollNo" required value={formData.rollNo} onChange={handleChange} disabled={isEditing}
                       className={`w-full bg-white/60 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-400 transition-all ${isEditing ? 'opacity-50 cursor-not-allowed' : ''}`} />
                 {isEditing && <p className="text-xs text-gray-400 mt-1">Roll No acts as Primary Key and cannot be edited.</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Contact Number</label>
                <input type="text" name="contactNumber" required value={formData.contactNumber} onChange={handleChange} 
                       className="w-full bg-white/60 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-400 transition-all" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
                  <input type="password" name="password" required value={formData.password} onChange={handleChange} 
                         className="w-full bg-white/60 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-400 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Confirm Pwd</label>
                  <input type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handleChange} 
                         className="w-full bg-white/60 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-400 transition-all" />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-md transition-all">
                  {isEditing ? 'Save Changes' : 'Register Now'}
                </button>
                {isEditing && (
                  <button type="button" onClick={() => { setIsEditing(false); setFormData(initialFormState); }} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-all">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Right Col: Dashboard & Data Table */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Search Bar Top */}
          <div className="glass-panel p-5 rounded-xl flex items-center justify-between shadow-sm">
            <h3 className="font-semibold text-gray-700 text-lg">Active Students</h3>
            <div className="relative w-72">
              <input type="text" placeholder="Search by Roll No..." value={searchQuery} onChange={handleSearchChange}
                     className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full text-sm outline-none focus:ring-2 focus:ring-blue-400 transition-all" />
              <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Table View */}
          <div className="glass-panel rounded-2xl overflow-hidden shadow-sm flex-grow">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider border-b border-gray-200">
                    <th className="p-4 font-semibold">Roll No</th>
                    <th className="p-4 font-semibold">Name</th>
                    <th className="p-4 font-semibold">Contact</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white/40 divide-y divide-gray-100">
                  {students.length > 0 ? students.map((student) => (
                    <tr key={student._id} className="table-row-hover text-gray-800">
                      <td className="p-4 font-mono font-medium">{student.rollNo}</td>
                      <td className="p-4 font-medium">{student.firstName} {student.lastName}</td>
                      <td className="p-4">{student.contactNumber}</td>
                      <td className="p-4 text-right flex justify-end gap-2">
                        <button onClick={() => handleEdit(student)} className="px-3 py-1.5 text-sm bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-md font-medium transition-colors">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(student.rollNo)} className="px-3 py-1.5 text-sm bg-red-50 hover:bg-red-100 text-red-600 rounded-md font-medium transition-colors">
                          Delete
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="4" className="p-10 text-center text-gray-500 font-medium">
                        {searchQuery ? 'No students match your search.' : 'No students found. Register your first student.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
