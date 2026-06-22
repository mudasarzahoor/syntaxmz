require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const bcrypt = require('bcryptjs');
const net = require('net');

const authRoutes = require('./server/routes/auth');
const apiRoutes = require('./server/routes/api');
const {
  User,
  Settings,
  Skill,
  Project,
  Service,
  Testimonial,
  Pricing
} = require('./server/models/Schemas');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/syntaxmz';

// Helper to check if MongoDB port is reachable before connecting Mongoose/MongoStore
function checkMongoPort(uri) {
  return new Promise((resolve) => {
    try {
      let host = '127.0.0.1';
      let port = 27017;
      
      const match = uri.match(/mongodb:\/\/(?:[^@\n]+@)?([^:\/\n]+)(?::([0-9]+))?/);
      if (match) {
        host = match[1];
        port = parseInt(match[2]) || 27017;
      }
      
      const socket = new net.Socket();
      socket.setTimeout(1500); // 1.5 second timeout
      
      socket.on('connect', () => {
        socket.destroy();
        resolve(true);
      });
      
      socket.on('error', () => {
        socket.destroy();
        resolve(false);
      });
      
      socket.on('timeout', () => {
        socket.destroy();
        resolve(false);
      });
      
      socket.connect(port, host);
    } catch (e) {
      resolve(false);
    }
  });
}

// Body parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function start() {
  const isMongoAlive = await checkMongoPort(MONGO_URI);
  const sessionConfig = {
    secret: process.env.SESSION_SECRET || 'syntaxmz_super_secret_session_key_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      httpOnly: true,
      secure: false // Set to true in production with HTTPS
    }
  };

  if (isMongoAlive) {
    // 1. Connect Mongoose to Database
    mongoose
      .connect(MONGO_URI)
      .then(() => {
        console.log('[DATABASE] Connected to MongoDB successfully.');
        bootstrapDB();
      })
      .catch((err) => {
        console.error('[DATABASE] Connection failed:', err.message);
      });

    // 2. Configure MongoStore for sessions
    sessionConfig.store = MongoStore.create({
      mongoUrl: MONGO_URI,
      collectionName: 'sessions',
      mongoOptions: {
        serverSelectionTimeoutMS: 2000
      }
    });
    console.log('[SESSION] Using MongoStore persistent session database storage.');
  } else {
    console.warn('\n================================================================');
    console.warn('[WARNING] MongoDB is offline or unreachable at standard port.');
    console.warn(`Target connection URI: ${MONGO_URI}`);
    console.warn('The application will run in LOCAL DEMO MODE with in-memory sessions.');
    console.warn('To enable persistent CMS features, please ensure MongoDB is running');
    console.warn('or configure MONGO_URI in your .env file.');
    console.warn('================================================================\n');
    console.log('[SESSION] Using Express MemoryStore fallback session storage.');
  }

  app.use(session(sessionConfig));

  // Serve Static Frontend files
  app.use(express.static(path.join(__dirname, 'public')));

  // Setup routers
  app.use('/api/auth', authRoutes);
  app.use('/api', apiRoutes);

  // Fallback route serving HTML
  app.get('*', (req, res, next) => {
    if (req.url.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  // Start Server listening
  app.listen(PORT, () => {
    console.log(`[SERVER] SyntaxMZ running in production mode on http://localhost:${PORT}`);
  });
}

// Seed Initial Database Data
async function bootstrapDB() {
  try {
    // 1. Seed Admin User
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@syntaxmz.com').toLowerCase().trim();
    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      const rawPassword = process.env.ADMIN_PASSWORD || 'admin123';
      const hashedPassword = await bcrypt.hash(rawPassword, 10);
      const newAdmin = new User({
        email: adminEmail,
        password: hashedPassword
      });
      await newAdmin.save();
      console.log(`[SEED] Created default admin account: ${adminEmail}`);
    }

    // 2. Seed Settings
    const settingsCount = await Settings.countDocuments();
    if (settingsCount === 0) {
      const defaultSettings = new Settings({
        websiteName: 'SyntaxMZ',
        logoText: 'SyntaxMZ',
        faviconUrl: '/img/logo.svg',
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
          image: '' // empty defaults to styling placeholder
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
        }
      });
      await defaultSettings.save();
      console.log('[SEED] Created default settings document.');
    }

    // 3. Seed Skills
    const skillsCount = await Skill.countDocuments();
    if (skillsCount === 0) {
      const defaultSkills = [
        { name: 'HTML', percentage: 99, order: 1 },
        { name: 'CSS', percentage: 98, order: 2 },
        { name: 'JavaScript', percentage: 95, order: 3 },
        { name: 'Git', percentage: 92, order: 4 },
        { name: 'GitHub', percentage: 95, order: 5 },
        { name: 'VS Code', percentage: 98, order: 6 }
      ];
      await Skill.insertMany(defaultSkills);
      console.log('[SEED] Created default skills list.');
    }

    // 4. Seed Projects
    const projectsCount = await Project.countDocuments();
    if (projectsCount === 0) {
      const defaultProjects = [
        {
          title: 'Portfolio Website',
          description: 'A premium, highly interactive personal portfolio website designed for creative professionals. Optimized for maximum responsiveness, SEO, and visual excellence.',
          image: '/img/portfolio_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Live',
          order: 1
        },
        {
          title: 'Task Management Website',
          description: 'A modern project workspace and team organization tool. Features intuitive tasks drag-and-drop boards, statistics tracking, and interactive timelines.',
          image: '/img/task_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript', 'Node.js'],
          status: 'Live',
          order: 2
        },
        {
          title: 'Blog Website',
          description: 'A minimal blog platform featuring rich article editing, category filters, and premium reading mode. Built for developers to document their learning journey.',
          image: '/img/blog_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Live',
          order: 3
        },
        {
          title: 'E-Commerce Website',
          description: 'A full-featured shopping experience with cart management, advanced filter criteria, and secure checkout portals. Coming soon to public release.',
          image: '/img/ecommerce_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Coming Soon',
          order: 4
        },
        {
          title: 'Restaurant Website',
          description: 'A restaurant presentation platform showcasing digital menus, instant reservation bookings, and beautiful food plating animations.',
          image: '/img/restaurant_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Coming Soon',
          order: 5
        },
        {
          title: 'Business Website',
          description: 'A corporate web platform built for scaling digital agencies and services. Includes interactive analytics visualizers and marketing pipelines.',
          image: '/img/business_mockup.svg',
          url: '#',
          technologies: ['HTML', 'CSS', 'JavaScript'],
          status: 'Coming Soon',
          order: 6
        }
      ];
      await Project.insertMany(defaultProjects);
      console.log('[SEED] Created default projects list.');
    }

    // 5. Seed Services
    const servicesCount = await Service.countDocuments();
    if (servicesCount === 0) {
      const defaultServices = [
        {
          title: 'Portfolio Development',
          description: 'Design and code modern, custom personal brands and developer portfolios that showcase achievements and stand out to recruiters.',
          icon: 'person-badge',
          order: 1
        },
        {
          title: 'Business Websites',
          description: 'Elevate your brand with highly structured corporate profiles and websites designed to convert web visitors into long-term clients.',
          icon: 'briefcase',
          order: 2
        },
        {
          title: 'Landing Pages',
          description: 'Create high-converting single-page marketing funnels focused on maximum speed, readability, and immediate lead capture.',
          icon: 'lightning-charge',
          order: 3
        },
        {
          title: 'Dashboard Development',
          description: 'Build robust administrative interfaces and metrics dashboards that make operational tracking clean and straightforward.',
          icon: 'cpu',
          order: 4
        },
        {
          title: 'UI/UX Design',
          description: 'Craft intuitive layouts, typography guidelines, and user flows that guarantee a seamless experience on all screens.',
          icon: 'palette',
          order: 5
        },
        {
          title: 'Website Maintenance',
          description: 'Optimize existing websites for higher search engine ranks, upgrade old frameworks, and patch security protocols regularly.',
          icon: 'tools',
          order: 6
        }
      ];
      await Service.insertMany(defaultServices);
      console.log('[SEED] Created default services list.');
    }

    // 6. Seed Testimonials
    const testimonialsCount = await Testimonial.countDocuments();
    if (testimonialsCount === 0) {
      const defaultTestimonials = [
        {
          clientName: 'Sarah Jenkins',
          profession: 'Product Manager at TechHub',
          review: 'Working with Mudasar was a game changer. He delivered a flawless portfolio website that perfectly represents our digital brand. High attention to detail and clean design!',
          rating: 5,
          image: ''
        },
        {
          clientName: 'Alex Mercer',
          profession: 'Founder of CloudNine',
          review: 'The CMS dashboard Mudasar built is extremely easy to use. Our team can edit text, upload mockups, and track messages without touches of code. Exceptional development work.',
          rating: 5,
          image: ''
        },
        {
          clientName: 'Rohan Malik',
          profession: 'Creative Director at PixelPoint',
          review: 'Outstanding responsiveness and communication. He transformed our complex landing page mocks into beautiful, semantic HTML/CSS code that loads instantly.',
          rating: 5,
          image: ''
        },
        {
          clientName: 'Elena Rostova',
          profession: 'E-commerce Lead',
          review: 'He is our go-to developer for custom frontend designs and administrative layouts. Highly professional, responsive, and keeps code structure highly organized.',
          rating: 5,
          image: ''
        }
      ];
      await Testimonial.insertMany(defaultTestimonials);
      console.log('[SEED] Created default testimonials.');
    }

    // 7. Seed Pricing plans
    const pricingCount = await Pricing.countDocuments();
    if (pricingCount === 0) {
      const defaultPricing = [
        {
          title: 'Starter',
          price: '$299',
          period: 'project',
          features: ['Responsive Design', 'Contact Form', 'Basic SEO', 'Portfolio Website'],
          isFeatured: false,
          order: 1
        },
        {
          title: 'Standard',
          price: '$599',
          period: 'project',
          features: ['Custom Design', 'Advanced Animations', 'SEO Optimization', 'High Performance'],
          isFeatured: true,
          order: 2
        },
        {
          title: 'Premium',
          price: '$999',
          period: 'project',
          features: ['Full Custom Development', 'CMS Dashboard', 'Advanced Features', 'Priority Support'],
          isFeatured: false,
          order: 3
        }
      ];
      await Pricing.insertMany(defaultPricing);
      console.log('[SEED] Created default pricing plans.');
    }
  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
}

// Bootstrap trigger
start();
