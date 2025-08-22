// src/pages/Contact.js
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { sendContactMessage, subscribeToNewsletter } from '../services/api';

const Contact = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendContactMessage({
        name: form.name,
        email: form.email,
        subject: form.subject,
        message: form.message,
      });
      toast.success('Message sent successfully!');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      console.error(err);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!form.email) {
      toast.error('Enter your email to subscribe');
      return;
    }
    try {
      await subscribeToNewsletter(form.email, form.name.split(' ')[0] || '');
      toast.success('Subscribed to newsletter!');
    } catch (err) {
      console.error(err);
      toast.error('Subscription failed.');
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <h1>Contact Us</h1>
      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <form className="card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input className="form-control" name="name" value={form.name} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" className="form-control" name="email" value={form.email} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label>Subject</label>
            <input className="form-control" name="subject" value={form.subject} onChange={onChange} />
          </div>
          <div className="form-group">
            <label>Message</label>
            <textarea rows="5" className="form-control" name="message" value={form.message} onChange={onChange} required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        <aside className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ marginBottom: '1rem' }}>Our Store</h3>
          <p>Nairobi, Kenya</p>
          <p>Email: support@jewelstore.test</p>
          <p>Phone: +254 700 000 000</p>
          <hr style={{ margin: '1rem 0', borderColor: 'var(--gray)' }} />
          <h4 style={{ marginBottom: 8 }}>Newsletter</h4>
          <form onSubmit={handleSubscribe}>
            <input
              type="email"
              className="form-control"
              placeholder="Your email"
              value={form.email}
              onChange={onChange}
              name="email"
              style={{ marginBottom: 8 }}
            />
            <button className="btn btn-secondary" type="submit">Subscribe</button>
          </form>
        </aside>
      </div>
    </div>
  );
};

export default Contact;
