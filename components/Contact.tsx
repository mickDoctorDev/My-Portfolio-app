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
    <section id="contact" className="py-20 md:py-32 relative z-10">
      <div className="container mx-auto text-center max-w-4xl px-4">
        <AnimateOnScroll animation="slide-up">
          <h2 className="text-2xl md:text-5xl font-grotesk uppercase tracking-widest text-cream mb-2">
            Let's Connect
          </h2>
          {/* Accent Cursive Subtitle */}
          <p className="text-lg md:text-2xl font-condiment text-neon tracking-wide mb-4 transform -rotate-1 select-none">
            Establish a secure channel
          </p>
          {/* Underline neon bar */}
          <div className="w-20 h-1 bg-neon mx-auto mb-10 rounded-full shadow-[0_0_8px_#6FFF00]"></div>
          
          <p className="text-xs sm:text-sm md:text-base font-mono text-cream/70 leading-relaxed mb-12 max-w-2xl mx-auto">
            I'm always open to discussing new projects, creative ideas, or opportunities. Fill out the form below to beam a message directly to my inbox.
          </p>
        </AnimateOnScroll>
        
        <AnimateOnScroll animation="slide-up" delay={200}>
          <form 
            onSubmit={handleSubmit} 
            className="group liquid-glass p-8 md:p-12 rounded-3xl border border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.4)] transition-all duration-500 ease-in-out focus-within:scale-102 focus-within:border-neon/40 focus-within:shadow-[0_0_45px_rgba(111,255,0,0.15)] relative overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="text-left">
                <label htmlFor="name" className="block text-xs font-mono uppercase tracking-widest text-neon/80 mb-2 transition-colors duration-300">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full liquid-glass bg-white/[0.01] border border-white/10 rounded-xl px-4 py-3 text-cream placeholder-cream/35 focus:outline-none focus:border-neon focus:ring-1 focus:ring-neon transition-all duration-300 font-mono"
                  placeholder="Your Name"
                  required
                />
              </div>
              <div className="text-left">
                <label htmlFor="surname" className="block text-xs font-mono uppercase tracking-widest text-neon/80 mb-2 transition-colors duration-300">Surname</label>
                <input
                  type="text"
                  id="surname"
                  name="surname"
                  value={formData.surname}
                  onChange={handleChange}
                  className="w-full liquid-glass bg-white/[0.01] border border-white/10 rounded-xl px-4 py-3 text-cream placeholder-cream/35 focus:outline-none focus:border-neon focus:ring-1 focus:ring-neon transition-all duration-300 font-mono"
                  placeholder="Your Surname"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="text-left">
                <label htmlFor="email" className="block text-xs font-mono uppercase tracking-widest text-neon/80 mb-2 transition-colors duration-300">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full liquid-glass bg-white/[0.01] border border-white/10 rounded-xl px-4 py-3 text-cream placeholder-cream/35 focus:outline-none focus:border-neon focus:ring-1 focus:ring-neon transition-all duration-300 font-mono"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="text-left">
                <label htmlFor="tel" className="block text-xs font-mono uppercase tracking-widest text-neon/80 mb-2 transition-colors duration-300">Tel.</label>
                <input
                  type="tel"
                  id="tel"
                  name="tel"
                  value={formData.tel}
                  onChange={handleChange}
                  className="w-full liquid-glass bg-white/[0.01] border border-white/10 rounded-xl px-4 py-3 text-cream placeholder-cream/35 focus:outline-none focus:border-neon focus:ring-1 focus:ring-neon transition-all duration-300 font-mono"
                  placeholder="(+66)090-000-0000"
                />
              </div>
            </div>

            <div className="mb-6 text-left">
              <label htmlFor="subject" className="block text-xs font-mono uppercase tracking-widest text-neon/80 mb-2 transition-colors duration-300">Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className="w-full liquid-glass bg-white/[0.01] border border-white/10 rounded-xl px-4 py-3 text-cream placeholder-cream/35 focus:outline-none focus:border-neon focus:ring-1 focus:ring-neon transition-all duration-300 font-mono"
                placeholder="Subject"
              />
            </div>
            
            <div className="mb-8 text-left">
               <label htmlFor="message" className="block text-xs font-mono uppercase tracking-widest text-neon/80 mb-2 transition-colors duration-300">Message</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                className="w-full liquid-glass bg-white/[0.01] border border-white/10 rounded-xl px-4 py-3 text-cream placeholder-cream/35 focus:outline-none focus:border-neon focus:ring-1 focus:ring-neon transition-all duration-300 font-mono"
                placeholder="Tell me something"
                required
              ></textarea>
            </div>
            
            <button
              type="submit"
              className="liquid-glass w-full md:w-auto font-grotesk uppercase tracking-widest text-sm md:text-lg text-cream hover:text-neon py-3 px-6 md:py-4 md:px-12 rounded-full border border-white/10 shadow-[0_0_20px_rgba(111,255,0,0.1)] hover:shadow-[0_0_35px_rgba(111,255,0,0.3)] transform hover:scale-105 transition-all duration-300"
            >
              Send Message
            </button>
          </form>
        </AnimateOnScroll>
      </div>
    </section>
  );
};

export default Contact;