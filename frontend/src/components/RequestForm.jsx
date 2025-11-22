import React, { useState } from 'react';
import axios from 'axios';

export default function RequestForm() {
  const [form, setForm] = useState({ blood_type: '', amount: 1, hospital: '' });

  async function submit(e) {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/requests', form);
      alert('Created request id ' + res.data.id);
      setForm({ blood_type: '', amount: 1, hospital: '' });
    } catch (err) {
      console.error(err);
      alert('Request failed');
    }
  }

  return (
    <form onSubmit={submit}>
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
          type="number" 
          min="1" 
          placeholder="Units Required"
          value={form.amount} 
          onChange={e => setForm({...form, amount: Number(e.target.value)})} 
          required 
        />
      </div>
      <div className="form-group">
        <input 
          placeholder="Hospital Name" 
          value={form.hospital} 
          onChange={e => setForm({...form, hospital: e.target.value})} 
          required 
        />
      </div>
      <button type="submit">Submit Request</button>
    </form>
  );
}
