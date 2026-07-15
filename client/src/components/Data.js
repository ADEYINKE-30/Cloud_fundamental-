import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Data() {
  const [dataItems, setDataItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    value: '',
    category: 'general'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get('/api/data');
      setDataItems(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch data');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/data', formData);
      setFormData({ title: '', description: '', value: '', category: 'general' });
      fetchData();
      setError('');
    } catch (err) {
      setError('Failed to create data: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axios.delete(`/api/data/${id}`);
        fetchData();
      } catch (err) {
        setError('Failed to delete data');
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) return <div className="loading">Loading data...</div>;

  return (
    <div className="container">
      <h2>Data Management</h2>
      
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title:</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Description:</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
          />
        </div>

        <div className="form-group">
          <label>Value:</label>
          <input
            type="number"
            name="value"
            value={formData.value}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Category:</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="general">General</option>
            <option value="important">Important</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        <button type="submit">Add Data</button>
      </form>

      <div className="items-list">
        <h3>All Data Items ({dataItems.length})</h3>
        {dataItems.map((item) => (
          <div key={item._id} className="item-card">
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <p><strong>Value:</strong> {item.value}</p>
            <p><strong>Category:</strong> <span style={{
              padding: '3px 8px',
              borderRadius: '4px',
              backgroundColor: item.category === 'urgent' ? '#dc3545' : 
                              item.category === 'important' ? '#ffc107' : '#6c757d',
              color: 'white',
              fontSize: '12px'
            }}>{item.category}</span></p>
            <p><strong>Created:</strong> {new Date(item.createdAt).toLocaleDateString()}</p>
            <div className="item-actions">
              <button className="delete-btn" onClick={() => handleDelete(item._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
        {dataItems.length === 0 && <p>No data items found. Add your first item above!</p>}
      </div>
    </div>
  );
}

export default Data;
