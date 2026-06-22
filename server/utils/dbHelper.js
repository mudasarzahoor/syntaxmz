const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_FILE = path.join(__dirname, '../db.json');

const {
  User,
  Settings,
  Skill,
  Project,
  Service,
  Testimonial,
  Pricing,
  Message,
  Media
} = require('../models/Schemas');

// Initialize local JSON file if it doesn't exist
function initFallbackDb() {
  if (!fs.existsSync(DB_FILE)) {
    const defaultDb = {
      users: [{
        _id: 'default_admin_id',
        email: (process.env.ADMIN_EMAIL || 'admin@syntaxmz.com').toLowerCase().trim(),
        password: bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10)
      }],
      settings: {
        websiteName: 'SyntaxMZ',
        logoText: 'SyntaxMZ',
        faviconUrl: '/img/logo.svg',
        colors: {
          primary: '#7C3AED',
          secondary: '#F3F4F6',
          bg: '#FFFFFF'
        },
        hero: {
          intro: "Hello, I'm",
          name: 'Mudasar Zahoor',
          role: 'Frontend Developer • Web Designer • Digital Creator',
          description: 'I design and build premium responsive websites, corporate portfolios, and custom web applications that combine creative interfaces with high-performance code.',
          buttonText: 'Hire Me',
          buttonUrl: '#contact'
        },
        about: {
          title: 'About Me',
          content: 'I am a passionate frontend developer and digital solutions architect with expertise in designing highly interactive, user-friendly, and modern responsive websites. I specialize in turning complex designs into functional, clean, and optimized web layouts. My goal is to build digital products that offer both elegance and professional scalability.',
          image: ''
        },
        cta: {
          title: "Have a Project in Mind? Let's Build It Together.",
          description: 'I am open to new development projects, website upgrades, and business consultations. Get in touch to design your next premium web presence.',
          email: 'admin@syntaxmz.com',
          whatsapp: '923000000000'
        },
        contact: {
          title: 'Ready to Grow Your Digital Presence?',
          email: 'admin@syntaxmz.com',
          whatsapp: '923000000000',
          text: 'Have a project you would like to discuss? Fill out the contact form or send a message directly via email or WhatsApp, and let\'s build something outstanding.'
        },
        socials: {
          linkedin: 'https://linkedin.com',
          github: 'https://github.com',
          instagram: 'https://instagram.com',
          facebook: 'https://facebook.com',
          snapchat: 'https://snapchat.com',
          tiktok: 'https://tiktok.com'
        },
        footer: {
          aboutText: 'SyntaxMZ is the professional portfolio of Mudasar Zahoor, dedicated to creating premium web experiences, custom interactive sites, and full-featured CMS dashboards.',
          copyrightText: '© 2026 SyntaxMZ. All Rights Reserved.'
        },
        visitorsTotal: 0,
        visitorsMonthly: 0
      },
      skills: [
        { _id: 'sk1', name: 'HTML', percentage: 99, order: 1 },
        { _id: 'sk2', name: 'CSS', percentage: 98, order: 2 },
        { _id: 'sk3', name: 'JavaScript', percentage: 95, order: 3 },
        { _id: 'sk4', name: 'Git', percentage: 92, order: 4 },
        { _id: 'sk5', name: 'GitHub', percentage: 95, order: 5 },
        { _id: 'sk6', name: 'VS Code', percentage: 98, order: 6 }
      ],
      projects: [
        {
          _id: 'p1',
          title: 'Portfolio Website',
          description: 'A premium, highly interactive personal portfolio website designed for creative professionals. Optimized for maximum responsiveness, SEO, and visual excellence.',
          image: '/img/portfolio_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Live',
          order: 1
        },
        {
          _id: 'p2',
          title: 'Task Management Website',
          description: 'A modern project workspace and team organization tool. Features intuitive tasks drag-and-drop boards, statistics tracking, and interactive timelines.',
          image: '/img/task_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript', 'Node.js'],
          status: 'Live',
          order: 2
        },
        {
          _id: 'p3',
          title: 'Blog Website',
          description: 'A minimal blog platform featuring rich article editing, category filters, and premium reading mode. Built for developers to document their learning journey.',
          image: '/img/blog_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Live',
          order: 3
        },
        {
          _id: 'p4',
          title: 'E-Commerce Website',
          description: 'A full-featured shopping experience with cart management, advanced filter criteria, and secure checkout portals. Coming soon to public release.',
          image: '/img/ecommerce_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Coming Soon',
          order: 4
        },
        {
          _id: 'p5',
          title: 'Restaurant Website',
          description: 'A restaurant presentation platform showcasing digital menus, instant reservation bookings, and beautiful food plating animations.',
          image: '/img/restaurant_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Coming Soon',
          order: 5
        },
        {
          _id: 'p6',
          title: 'Business Website',
          description: 'A corporate web platform built for scaling digital agencies and services. Includes interactive analytics visualizers and marketing pipelines.',
          image: '/img/business_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Coming Soon',
          order: 6
        }
      ],
      services: [
        { _id: 'srv1', title: 'Portfolio Development', description: 'Design and code modern, custom personal brands and developer portfolios that showcase achievements and stand out to recruiters.', icon: 'person-badge', order: 1 },
        { _id: 'srv2', title: 'Business Websites', description: 'Elevate your brand with highly structured corporate profiles and websites designed to convert web visitors into long-term clients.', icon: 'briefcase', order: 2 },
        { _id: 'srv3', title: 'Landing Pages', description: 'Create high-converting single-page marketing funnels focused on maximum speed, readability, and immediate lead capture.', icon: 'lightning-charge', order: 3 },
        { _id: 'srv4', title: 'Dashboard Development', description: 'Build robust administrative interfaces and metrics dashboards that make operational tracking clean and straightforward.', icon: 'cpu', order: 4 },
        { _id: 'srv5', title: 'UI/UX Design', description: 'Craft intuitive layouts, typography guidelines, and user flows that guarantee a seamless experience on all screens.', icon: 'palette', order: 5 },
        { _id: 'srv6', title: 'Website Maintenance', description: 'Optimize existing websites for higher search engine ranks, upgrade old frameworks, and patch security protocols regularly.', icon: 'tools', order: 6 }
      ],
      testimonials: [
        { _id: 't1', clientName: 'Sarah Jenkins', profession: 'Product Manager at TechHub', review: 'Working with Mudasar was a game changer. He delivered a flawless portfolio website that perfectly represents our digital brand. High attention to detail and clean design!', rating: 5, image: '' },
        { _id: 't2', clientName: 'Alex Mercer', profession: 'Founder of CloudNine', review: 'The CMS dashboard Mudasar built is extremely easy to use. Our team can edit text, upload mockups, and track messages without touches of code. Exceptional development work.', rating: 5, image: '' },
        { _id: 't3', clientName: 'Rohan Malik', profession: 'Creative Director at PixelPoint', review: 'Outstanding responsiveness and communication. He transformed our complex landing page mocks into beautiful, semantic HTML/CSS code that loads instantly.', rating: 5, image: '' },
        { _id: 't4', clientName: 'Elena Rostova', profession: 'E-commerce Lead', review: 'He is our go-to developer for custom frontend designs and administrative layouts. Highly professional, responsive, and keeps code structure highly organized.', rating: 5, image: '' }
      ],
      pricing: [
        { _id: 'pr1', title: 'Starter', price: '$299', period: 'project', features: ['Responsive Design', 'Contact Form', 'Basic SEO', 'Portfolio Website'], isFeatured: false, order: 1 },
        { _id: 'pr2', title: 'Standard', price: '$599', period: 'project', features: ['Custom Design', 'Advanced Animations', 'SEO Optimization', 'High Performance'], isFeatured: true, order: 2 },
        { _id: 'pr3', title: 'Premium', price: '$999', period: 'project', features: ['Full Custom Development', 'CMS Dashboard', 'Advanced Features', 'Priority Support'], isFeatured: false, order: 3 }
      ],
      messages: [],
      media: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2), 'utf8');
  }
}

function readDb() {
  initFallbackDb();
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

// Generate MongoDB-like Hex ID for local mock items
function generateId() {
  return Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10);
}

module.exports = {
  // SETTINGS
  getSettings: async (isPublicRequest) => {
    if (isDbConnected()) {
      let settings = await Settings.findOne();
      if (!settings) {
        settings = new Settings({});
        await settings.save();
      }
      if (isPublicRequest) {
        settings.visitorsTotal += 1;
        if (Math.random() > 0.6) {
          settings.visitorsMonthly += 1;
        }
        await settings.save();
      }
      return settings;
    } else {
      const db = readDb();
      if (isPublicRequest) {
        db.settings.visitorsTotal = (db.settings.visitorsTotal || 0) + 1;
        if (Math.random() > 0.6) {
          db.settings.visitorsMonthly = (db.settings.visitorsMonthly || 0) + 1;
        }
        writeDb(db);
      }
      return db.settings;
    }
  },
  updateSettings: async (body) => {
    if (isDbConnected()) {
      return await Settings.findOneAndUpdate({}, body, { new: true, upsert: true });
    } else {
      const db = readDb();
      db.settings = { ...db.settings, ...body };
      writeDb(db);
      return db.settings;
    }
  },

  // SKILLS
  getSkills: async () => {
    if (isDbConnected()) {
      return await Skill.find().sort({ order: 1 });
    } else {
      const db = readDb();
      return (db.skills || []).sort((a, b) => (a.order || 0) - (b.order || 0));
    }
  },
  createSkill: async (body) => {
    if (isDbConnected()) {
      const skill = new Skill(body);
      return await skill.save();
    } else {
      const db = readDb();
      const newSkill = { _id: generateId(), ...body };
      db.skills.push(newSkill);
      writeDb(db);
      return newSkill;
    }
  },
  updateSkill: async (id, body) => {
    if (isDbConnected()) {
      return await Skill.findByIdAndUpdate(id, body, { new: true });
    } else {
      const db = readDb();
      const index = db.skills.findIndex(s => s._id === id);
      if (index === -1) return null;
      db.skills[index] = { ...db.skills[index], ...body };
      writeDb(db);
      return db.skills[index];
    }
  },
  deleteSkill: async (id) => {
    if (isDbConnected()) {
      return await Skill.findByIdAndDelete(id);
    } else {
      const db = readDb();
      const index = db.skills.findIndex(s => s._id === id);
      if (index === -1) return null;
      const deleted = db.skills.splice(index, 1);
      writeDb(db);
      return deleted[0];
    }
  },

  // PROJECTS
  getProjects: async () => {
    if (isDbConnected()) {
      return await Project.find().sort({ order: 1 });
    } else {
      const db = readDb();
      return (db.projects || []).sort((a, b) => (a.order || 0) - (b.order || 0));
    }
  },
  createProject: async (body) => {
    if (isDbConnected()) {
      const project = new Project(body);
      return await project.save();
    } else {
      const db = readDb();
      const newProj = { _id: generateId(), ...body };
      db.projects.push(newProj);
      writeDb(db);
      return newProj;
    }
  },
  updateProject: async (id, body) => {
    if (isDbConnected()) {
      return await Project.findByIdAndUpdate(id, body, { new: true });
    } else {
      const db = readDb();
      const index = db.projects.findIndex(p => p._id === id);
      if (index === -1) return null;
      db.projects[index] = { ...db.projects[index], ...body };
      writeDb(db);
      return db.projects[index];
    }
  },
  deleteProject: async (id) => {
    if (isDbConnected()) {
      return await Project.findByIdAndDelete(id);
    } else {
      const db = readDb();
      const index = db.projects.findIndex(p => p._id === id);
      if (index === -1) return null;
      const deleted = db.projects.splice(index, 1);
      writeDb(db);
      return deleted[0];
    }
  },

  // SERVICES
  getServices: async () => {
    if (isDbConnected()) {
      return await Service.find().sort({ order: 1 });
    } else {
      const db = readDb();
      return (db.services || []).sort((a, b) => (a.order || 0) - (b.order || 0));
    }
  },
  createService: async (body) => {
    if (isDbConnected()) {
      const service = new Service(body);
      return await service.save();
    } else {
      const db = readDb();
      const newSrv = { _id: generateId(), ...body };
      db.services.push(newSrv);
      writeDb(db);
      return newSrv;
    }
  },
  updateService: async (id, body) => {
    if (isDbConnected()) {
      return await Service.findByIdAndUpdate(id, body, { new: true });
    } else {
      const db = readDb();
      const index = db.services.findIndex(s => s._id === id);
      if (index === -1) return null;
      db.services[index] = { ...db.services[index], ...body };
      writeDb(db);
      return db.services[index];
    }
  },
  deleteService: async (id) => {
    if (isDbConnected()) {
      return await Service.findByIdAndDelete(id);
    } else {
      const db = readDb();
      const index = db.services.findIndex(s => s._id === id);
      if (index === -1) return null;
      const deleted = db.services.splice(index, 1);
      writeDb(db);
      return deleted[0];
    }
  },

  // TESTIMONIALS
  getTestimonials: async () => {
    if (isDbConnected()) {
      return await Testimonial.find();
    } else {
      const db = readDb();
      return db.testimonials || [];
    }
  },
  createTestimonial: async (body) => {
    if (isDbConnected()) {
      const test = new Testimonial(body);
      return await test.save();
    } else {
      const db = readDb();
      const newTest = { _id: generateId(), ...body };
      db.testimonials.push(newTest);
      writeDb(db);
      return newTest;
    }
  },
  updateTestimonial: async (id, body) => {
    if (isDbConnected()) {
      return await Testimonial.findByIdAndUpdate(id, body, { new: true });
    } else {
      const db = readDb();
      const index = db.testimonials.findIndex(t => t._id === id);
      if (index === -1) return null;
      db.testimonials[index] = { ...db.testimonials[index], ...body };
      writeDb(db);
      return db.testimonials[index];
    }
  },
  deleteTestimonial: async (id) => {
    if (isDbConnected()) {
      return await Testimonial.findByIdAndDelete(id);
    } else {
      const db = readDb();
      const index = db.testimonials.findIndex(t => t._id === id);
      if (index === -1) return null;
      const deleted = db.testimonials.splice(index, 1);
      writeDb(db);
      return deleted[0];
    }
  },

  // PRICING
  getPricing: async () => {
    if (isDbConnected()) {
      return await Pricing.find().sort({ order: 1 });
    } else {
      const db = readDb();
      return (db.pricing || []).sort((a, b) => (a.order || 0) - (b.order || 0));
    }
  },
  createPricing: async (body) => {
    if (isDbConnected()) {
      const pricing = new Pricing(body);
      return await pricing.save();
    } else {
      const db = readDb();
      const newPlan = { _id: generateId(), ...body };
      db.pricing.push(newPlan);
      writeDb(db);
      return newPlan;
    }
  },
  updatePricing: async (id, body) => {
    if (isDbConnected()) {
      return await Pricing.findByIdAndUpdate(id, body, { new: true });
    } else {
      const db = readDb();
      const index = db.pricing.findIndex(p => p._id === id);
      if (index === -1) return null;
      db.pricing[index] = { ...db.pricing[index], ...body };
      writeDb(db);
      return db.pricing[index];
    }
  },
  deletePricing: async (id) => {
    if (isDbConnected()) {
      return await Pricing.findByIdAndDelete(id);
    } else {
      const db = readDb();
      const index = db.pricing.findIndex(p => p._id === id);
      if (index === -1) return null;
      const deleted = db.pricing.splice(index, 1);
      writeDb(db);
      return deleted[0];
    }
  },

  // MESSAGES
  getMessages: async () => {
    if (isDbConnected()) {
      return await Message.find().sort({ createdAt: -1 });
    } else {
      const db = readDb();
      return (db.messages || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  },
  createMessage: async (body) => {
    if (isDbConnected()) {
      const msg = new Message(body);
      return await msg.save();
    } else {
      const db = readDb();
      const newMsg = {
        _id: generateId(),
        createdAt: new Date().toISOString(),
        isRead: false,
        ...body
      };
      db.messages.push(newMsg);
      writeDb(db);
      return newMsg;
    }
  },
  updateMessage: async (id, body) => {
    if (isDbConnected()) {
      return await Message.findByIdAndUpdate(id, body, { new: true });
    } else {
      const db = readDb();
      const index = db.messages.findIndex(m => m._id === id);
      if (index === -1) return null;
      db.messages[index] = { ...db.messages[index], ...body };
      writeDb(db);
      return db.messages[index];
    }
  },
  deleteMessage: async (id) => {
    if (isDbConnected()) {
      return await Message.findByIdAndDelete(id);
    } else {
      const db = readDb();
      const index = db.messages.findIndex(m => m._id === id);
      if (index === -1) return null;
      const deleted = db.messages.splice(index, 1);
      writeDb(db);
      return deleted[0];
    }
  },

  // MEDIA
  getMedia: async () => {
    if (isDbConnected()) {
      return await Media.find().sort({ createdAt: -1 });
    } else {
      const db = readDb();
      return (db.media || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  },
  createMedia: async (body) => {
    if (isDbConnected()) {
      const media = new Media(body);
      return await media.save();
    } else {
      const db = readDb();
      const newMedia = {
        _id: generateId(),
        createdAt: new Date().toISOString(),
        ...body
      };
      db.media.push(newMedia);
      writeDb(db);
      return newMedia;
    }
  },
  getMediaById: async (id) => {
    if (isDbConnected()) {
      return await Media.findById(id);
    } else {
      const db = readDb();
      return db.media.find(m => m._id === id) || null;
    }
  },
  deleteMedia: async (id) => {
    if (isDbConnected()) {
      return await Media.findByIdAndDelete(id);
    } else {
      const db = readDb();
      const index = db.media.findIndex(m => m._id === id);
      if (index === -1) return null;
      const deleted = db.media.splice(index, 1);
      writeDb(db);
      return deleted[0];
    }
  },

  // STATS
  getStats: async () => {
    if (isDbConnected()) {
      const totalMessages = await Message.countDocuments();
      const readMessages = await Message.countDocuments({ isRead: true });
      const unreadMessages = await Message.countDocuments({ isRead: false });

      const totalProjects = await Project.countDocuments();
      const liveProjects = await Project.countDocuments({ status: 'Live' });
      const draftProjects = await Project.countDocuments({ status: 'Draft' });

      const totalTestimonials = await Testimonial.countDocuments();
      const settings = await Settings.findOne() || { visitorsTotal: 0, visitorsMonthly: 0 };

      return {
        messages: { total: totalMessages, read: readMessages, unread: unreadMessages },
        projects: { total: totalProjects, live: liveProjects, draft: draftProjects },
        testimonials: { total: totalTestimonials },
        visitors: { total: settings.visitorsTotal || 0, monthly: settings.visitorsMonthly || 0 }
      };
    } else {
      const db = readDb();
      const msgs = db.messages || [];
      const projs = db.projects || [];
      return {
        messages: {
          total: msgs.length,
          read: msgs.filter(m => m.isRead).length,
          unread: msgs.filter(m => !m.isRead).length
        },
        projects: {
          total: projs.length,
          live: projs.filter(p => p.status === 'Live').length,
          draft: projs.filter(p => p.status === 'Draft').length
        },
        testimonials: {
          total: (db.testimonials || []).length
        },
        visitors: {
          total: db.settings.visitorsTotal || 0,
          monthly: db.settings.visitorsMonthly || 0
        }
      };
    }
  },

  // USER / AUTH
  getUserByEmail: async (email) => {
    if (isDbConnected()) {
      return await User.findOne({ email });
    } else {
      const db = readDb();
      return db.users.find(u => u.email === email) || null;
    }
  },
  updateUserPassword: async (id, password) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    if (isDbConnected()) {
      return await User.findByIdAndUpdate(id, { password: hashedPassword });
    } else {
      const db = readDb();
      const index = db.users.findIndex(u => u._id === id || u.email === 'admin@syntaxmz.com');
      if (index === -1) return null;
      db.users[index].password = hashedPassword;
      writeDb(db);
      return db.users[index];
    }
  }
};
