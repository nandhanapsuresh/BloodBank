import React, { useState } from 'react';
import axios from 'axios';

export default function RegisterForm() {
  const [form, setForm] = useState({ name: '', blood_type: '', city: '', phone: '' });

  async function submit(e) {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/donors', form);
      alert('Registered donor id ' + res.data.id);
      setForm({ name: '', blood_type: '', city: '', phone: '' });
    } catch (err) {
      console.error(err);
      alert('Registration failed');
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="form-group">
        <input 
          placeholder="Name" 
          value={form.name} 
          onChange={e => setForm({...form, name: e.target.value})} 
          required 
        />
      </div>
      <div className="form-group">
        <select 
          value={form.blood_type} 
          onChange={e => setForm({...form, blood_type: e.target.value})} 
          required
        >
          <option value="">Select Blood Type</option>
          <option value="A+">A+</option>
          <option value="A-">A-</option>
          <option value="B+">B+</option>
          <option value="B-">B-</option>
          <option value="AB+">AB+</option>
          <option value="AB-">AB-</option>
          <option value="O+">O+</option>
          <option value="O-">O-</option>
        </select>
      </div>
      <div className="form-group">
        <input 
          placeholder="City" 
          value={form.city} 
          onChange={e => setForm({...form, city: e.target.value})} 
        />
      </div>
      <div className="form-group">
        <input 
          placeholder="Phone" 
          value={form.phone} 
          onChange={e => setForm({...form, phone: e.target.value})} 
        />
      </div>
      <button type="submit">Register as Donor</button>
    </form>
  );
}
