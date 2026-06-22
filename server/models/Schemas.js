const mongoose = require('mongoose');

// Settings Schema for general website settings
const SettingsSchema = new mongoose.Schema({
  websiteName: { type: String, default: 'SyntaxMZ' },
  logoText: { type: String, default: 'SyntaxMZ' },
  faviconUrl: { type: String, default: '/favicon.ico' },
  colors: {
    primary: { type: String, default: '#7C3AED' }, // Violet
    secondary: { type: String, default: '#F3F4F6' }, // Soft Gray
    bg: { type: String, default: '#FFFFFF' } // White
  },
  hero: {
    intro: { type: String, default: "Hello, I'm" },
    name: { type: String, default: 'Mudasar Zahoor' },
    role: { type: String, default: 'Frontend Developer • Web Designer • Digital Creator' },
    description: { type: String, default: 'Create modern, professional, and visually stunning digital solutions optimized for high performance, accessibility, and exceptional user experience.' },
    buttonText: { type: String, default: 'Hire Me' },
    buttonUrl: { type: String, default: '#contact' }
  },
  about: {
    title: { type: String, default: 'About Me' },
    content: { type: String, default: 'I am a highly motivated web developer and digital creator focusing on building pixel-perfect, responsive web applications. I deliver end-to-end digital solutions that leverage the latest technologies, ensuring code maintainability and top-tier user interfaces.' },
    image: { type: String, default: '' } // Saved image path or empty string (displays placeholder)
  },
  cta: {
    title: { type: String, default: "Have a Project in Mind? Let's Build It Together." },
    description: { type: String, default: 'I am always open to discussing new projects, creative ideas, or opportunities to be part of your vision. Drop me an email or a message on WhatsApp and let\'s start building.' },
    email: { type: String, default: 'mudasar@syntaxmz.com' },
    whatsapp: { type: String, default: '923000000000' }
  },
  contact: {
    title: { type: String, default: 'Ready to Grow Your Digital Presence?' },
    email: { type: String, default: 'mudasar@syntaxmz.com' },
    whatsapp: { type: String, default: '923000000000' },
    text: { type: String, default: 'Feel free to reach out for collaborations, inquiries, or just to say hello! I will get back to you as soon as possible.' }
  },
  socials: {
    linkedin: { type: String, default: 'https://linkedin.com/' },
    github: { type: String, default: 'https://github.com/' },
    instagram: { type: String, default: 'https://instagram.com/' },
    facebook: { type: String, default: 'https://facebook.com/' },
    snapchat: { type: String, default: 'https://snapchat.com/' },
    tiktok: { type: String, default: 'https://tiktok.com/' }
  },
  footer: {
    aboutText: { type: String, default: 'SyntaxMZ delivers high-end custom web design, portfolio creation, and custom CMS dashboard solutions designed to elevate brands and drive digital success.' },
    copyrightText: { type: String, default: '© 2026 SyntaxMZ. All Rights Reserved.' }
  },
  visitorsTotal: { type: Number, default: 0 },
  visitorsMonthly: { type: Number, default: 0 }
});

// Skill Schema
const SkillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  percentage: { type: Number, required: true, min: 0, max: 100 },
  order: { type: Number, default: 0 }
});

// Project Schema
const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: '' },
  url: { type: String, default: '' },
  technologies: [{ type: String }],
  status: { type: String, default: 'Live' }, // Live, Draft, Coming Soon
  order: { type: Number, default: 0 }
});

// Service Schema
const ServiceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, default: 'globe' }, // Bootstrap Icon class name or simple key
  order: { type: Number, default: 0 }
});

// Testimonial Schema
const TestimonialSchema = new mongoose.Schema({
  clientName: { type: String, required: true },
  profession: { type: String, default: '' },
  review: { type: String, required: true },
  rating: { type: Number, default: 5, min: 1, max: 5 },
  image: { type: String, default: '' }
});

// Pricing Plan Schema
const PricingSchema = new mongoose.Schema({
  title: { type: String, required: true }, // Starter, Standard, Premium
  price: { type: String, required: true }, // e.g. "$49" or "Custom"
  period: { type: String, default: '' }, // e.g. "one-time" or "monthly"
  features: [{ type: String }],
  isFeatured: { type: Boolean, default: false },
  order: { type: Number, default: 0 }
});

// Message Schema (Contact inquiries)
const MessageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Media Schema for Media Library tracking
const MediaSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  mimetype: { type: String, required: true },
  path: { type: String, required: true },
  size: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

// User Schema (Single Administrator account)
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

module.exports = {
  Settings: mongoose.model('Settings', SettingsSchema),
  Skill: mongoose.model('Skill', SkillSchema),
  Project: mongoose.model('Project', ProjectSchema),
  Service: mongoose.model('Service', ServiceSchema),
  Testimonial: mongoose.model('Testimonial', TestimonialSchema),
  Pricing: mongoose.model('Pricing', PricingSchema),
  Message: mongoose.model('Message', MessageSchema),
  Media: mongoose.model('Media', MediaSchema),
  User: mongoose.model('User', UserSchema)
};
