import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlus, FiEdit2, FiTrash2, FiSave, FiX } from 'react-icons/fi';
import './ExpertManager.css';

const ExpertManager = () => {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    ho_ten: '',
    vai_tro: '',
    hinh_anh: '',
    mo_ta: '',
    kinh_nghiem: '',
    chuyen_mon: '',
    email: '',
    social_fb: '',
  });
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    fetchExperts();
  }, []);

  const fetchExperts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/experts');
      if (response.data.success) {
        setExperts(response.data.data);
      }
    } catch (error) {
      console.error('Lỗi khi tải chuyên gia:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (expert) => {
    setEditingId(expert.id);
    setFormData({
      ho_ten: expert.ho_ten,
      vai_tro: expert.vai_tro,
      hinh_anh: expert.hinh_anh,
      mo_ta: expert.mo_ta || '',
      kinh_nghiem: expert.kinh_nghiem || '',
      chuyen_mon: expert.chuyen_mon || '',
      email: expert.email || '',
      social_fb: expert.social_fb || '',
    });
  };

  const handleSave = async (id) => {
    try {
      if (id === 'new') {
        await axios.post('http://localhost:5000/api/experts', formData);
      } else {
        await axios.put(`http://localhost:5000/api/experts/${id}`, formData);
      }
      setEditingId(null);
      setIsAdding(false);
      fetchExperts();
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa chuyên gia này?')) {
      try {
        await axios.delete(`http://localhost:5000/api/experts/${id}`);
        fetchExperts();
      } catch (error) {
        alert('Lỗi: ' + error.message);
      }
    }
  };

  if (loading) return <div>Đang tải...</div>;

  return (
    <div className="expert-manager">
      <div className="manager-header">
        <h1>Quản lý chuyên gia</h1>
        <button className="add-btn" onClick={() => { setIsAdding(true); setEditingId('new'); setFormData({ ho_ten: '', vai_tro: '', hinh_anh: '', mo_ta: '' }); }}>
          <FiPlus /> Thêm chuyên gia
        </button>
      </div>

      <div className="expert-table-container">
        <table className="expert-table">
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Họ tên</th>
              <th>Vai trò</th>
              <th>Thông tin chi tiết</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {experts.map((expert) => (
              <tr key={expert.id}>
                <td>
                  {editingId === expert.id ? (
                    <input 
                      type="text" 
                      value={formData.hinh_anh} 
                      onChange={(e) => setFormData({...formData, hinh_anh: e.target.value})}
                      placeholder="Link ảnh"
                    />
                  ) : (
                    <img src={expert.hinh_anh} alt={expert.ho_ten} className="table-img" />
                  )}
                </td>
                <td>
                  {editingId === expert.id ? (
                    <input 
                      type="text" 
                      value={formData.ho_ten} 
                      onChange={(e) => setFormData({...formData, ho_ten: e.target.value})}
                    />
                  ) : (
                    expert.ho_ten
                  )}
                </td>
                <td>
                  {editingId === expert.id ? (
                    <input 
                      type="text" 
                      value={formData.vai_tro} 
                      onChange={(e) => setFormData({...formData, vai_tro: e.target.value})}
                    />
                  ) : (
                    expert.vai_tro
                  )}
                </td>
                <td>
                  {editingId === expert.id ? (
                    <div className="edit-details-grid">
                      <input type="text" placeholder="Kinh nghiệm" value={formData.kinh_nghiem} onChange={(e) => setFormData({...formData, kinh_nghiem: e.target.value})} />
                      <input type="text" placeholder="Chuyên môn" value={formData.chuyen_mon} onChange={(e) => setFormData({...formData, chuyen_mon: e.target.value})} />
                      <input type="text" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                      <input type="text" placeholder="Facebook" value={formData.social_fb} onChange={(e) => setFormData({...formData, social_fb: e.target.value})} />
                      <textarea placeholder="Mô tả" value={formData.mo_ta} onChange={(e) => setFormData({...formData, mo_ta: e.target.value})} />
                    </div>
                  ) : (
                    <div className="view-details-info">
                      <p><strong>KN:</strong> {expert.kinh_nghiem}</p>
                      <p><strong>CM:</strong> {expert.chuyen_mon}</p>
                    </div>
                  )}
                </td>
                <td className="actions">
                  {editingId === expert.id ? (
                    <>
                      <button className="save-btn" onClick={() => handleSave(expert.id)}><FiSave /></button>
                      <button className="cancel-btn" onClick={() => setEditingId(null)}><FiX /></button>
                    </>
                  ) : (
                    <>
                      <button className="edit-btn" onClick={() => handleEdit(expert)}><FiEdit2 /></button>
                      <button className="delete-btn" onClick={() => handleDelete(expert.id)}><FiTrash2 /></button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {isAdding && (
              <tr className="adding-row">
                <td><input type="text" placeholder="Link ảnh" onChange={(e) => setFormData({...formData, hinh_anh: e.target.value})} /></td>
                <td><input type="text" placeholder="Họ tên" onChange={(e) => setFormData({...formData, ho_ten: e.target.value})} /></td>
                <td><input type="text" placeholder="Vai trò" onChange={(e) => setFormData({...formData, vai_tro: e.target.value})} /></td>
                <td>
                  <div className="edit-details-grid">
                    <input type="text" placeholder="Kinh nghiệm" onChange={(e) => setFormData({...formData, kinh_nghiem: e.target.value})} />
                    <input type="text" placeholder="Chuyên môn" onChange={(e) => setFormData({...formData, chuyen_mon: e.target.value})} />
                    <input type="text" placeholder="Email" onChange={(e) => setFormData({...formData, email: e.target.value})} />
                    <input type="text" placeholder="Facebook" onChange={(e) => setFormData({...formData, social_fb: e.target.value})} />
                    <textarea placeholder="Mô tả" onChange={(e) => setFormData({...formData, mo_ta: e.target.value})} />
                  </div>
                </td>
                <td className="actions">
                  <button className="save-btn" onClick={() => handleSave('new')}><FiSave /></button>
                  <button className="cancel-btn" onClick={() => setIsAdding(false)}><FiX /></button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpertManager;
