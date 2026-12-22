import React, { useState } from 'react';
import AnimateOnScroll from './AnimateOnScroll';

const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    email: '',
    tel: '',
    subject: '',
    message: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, surname, email, tel, subject, message } = formData;
    
    const mailtoLink = `mailto:mick.doctordev@gmail.com?subject=${encodeURIComponent(subject || 'Contact from Portfolio')}&body=${encodeURIComponent(
      `Name: ${name} ${surname}\nEmail: ${email}\nTel: ${tel}\n\nMessage:\n${message}`
    )}`;
    
    window.location.href = mailtoLink;
  };

  return (
    <section id="contact" className="scene contact">
      <AnimateOnScroll>
        <h2 className="cond centered">Let's connect</h2>
        <p className="lead">
          I'm always open to discussing new projects, creative ideas, or opportunities. Fill out the form below to beam a message directly to my inbox.
        </p>
      </AnimateOnScroll>

      <form onSubmit={handleSubmit}>
        <label>
          Name
          <input type="text" name="name" autoComplete="given-name" value={formData.name} onChange={handleChange} placeholder="Your name" required />
        </label>
        <label>
          Surname
          <input type="text" name="surname" autoComplete="family-name" value={formData.surname} onChange={handleChange} placeholder="Your surname" />
        </label>
        <label>
          Email
          <input type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@mail.com" required />
        </label>
        <label>
          Tel.
          <input type="tel" name="tel" autoComplete="tel" value={formData.tel} onChange={handleChange} placeholder="0900000000" />
        </label>
        <label className="wide">
          Subject
          <input type="text" name="subject" value={formData.subject} onChange={handleChange} placeholder="Subject" />
        </label>
        <label className="wide">
          Message
          <textarea name="message" value={formData.message} onChange={handleChange} placeholder="Tell me something" required />
        </label>
        <button type="submit" className="cond">Send message</button>
      </form>
    </section>
  );
};

export default Contact;
