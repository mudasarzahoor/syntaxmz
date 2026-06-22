const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAdmin } = require('../middleware/auth');
const dbHelper = require('../utils/dbHelper');

// Multer Storage Configuration for Media Library
const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|svg|ico/i;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only images (jpg, png, gif, webp, svg, ico) are allowed.'));
  }
});

/* ==========================================================================
   SETTINGS ROUTES (CMS CONTROL)
   ========================================================================== */

// GET /api/settings - Fetch settings (and increment visitor count for public views)
router.get('/settings', async (req, res) => {
  try {
    const isPublic = !req.session || !req.session.userId;
    const settings = await dbHelper.getSettings(isPublic);
    return res.json(settings);
  } catch (error) {
    console.error('Fetch settings error:', error);
    return res.status(500).json({ error: 'Failed to retrieve website settings.' });
  }
});

// PUT /api/settings - Update settings (Admin only)
router.put('/settings', requireAdmin, async (req, res) => {
  try {
    const settings = await dbHelper.updateSettings(req.body);
    return res.json(settings);
  } catch (error) {
    console.error('Update settings error:', error);
    return res.status(500).json({ error: 'Failed to update website settings.' });
  }
});

/* ==========================================================================
   SKILLS ROUTES
   ========================================================================== */

// GET /api/skills
router.get('/skills', async (req, res) => {
  try {
    const skills = await dbHelper.getSkills();
    return res.json(skills);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve skills.' });
  }
});

// POST /api/skills (Admin)
router.post('/skills', requireAdmin, async (req, res) => {
  try {
    const skill = await dbHelper.createSkill(req.body);
    return res.status(201).json(skill);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to create skill.' });
  }
});

// PUT /api/skills/:id (Admin)
router.put('/skills/:id', requireAdmin, async (req, res) => {
  try {
    const skill = await dbHelper.updateSkill(req.params.id, req.body);
    if (!skill) return res.status(404).json({ error: 'Skill not found.' });
    return res.json(skill);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to update skill.' });
  }
});

// DELETE /api/skills/:id (Admin)
router.delete('/skills/:id', requireAdmin, async (req, res) => {
  try {
    const skill = await dbHelper.deleteSkill(req.params.id);
    if (!skill) return res.status(404).json({ error: 'Skill not found.' });
    return res.json({ message: 'Skill deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete skill.' });
  }
});

/* ==========================================================================
   PROJECTS ROUTES
   ========================================================================== */

// GET /api/projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await dbHelper.getProjects();
    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve projects.' });
  }
});

// POST /api/projects (Admin)
router.post('/projects', requireAdmin, async (req, res) => {
  try {
    const project = await dbHelper.createProject(req.body);
    return res.status(201).json(project);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to create project.' });
  }
});

// PUT /api/projects/:id (Admin)
router.put('/projects/:id', requireAdmin, async (req, res) => {
  try {
    const project = await dbHelper.updateProject(req.params.id, req.body);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    return res.json(project);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to update project.' });
  }
});

// DELETE /api/projects/:id (Admin)
router.delete('/projects/:id', requireAdmin, async (req, res) => {
  try {
    const project = await dbHelper.deleteProject(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    return res.json({ message: 'Project deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete project.' });
  }
});

/* ==========================================================================
   SERVICES ROUTES
   ========================================================================== */

// GET /api/services
router.get('/services', async (req, res) => {
  try {
    const services = await dbHelper.getServices();
    return res.json(services);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve services.' });
  }
});

// POST /api/services (Admin)
router.post('/services', requireAdmin, async (req, res) => {
  try {
    const service = await dbHelper.createService(req.body);
    return res.status(201).json(service);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to create service.' });
  }
});

// PUT /api/services/:id (Admin)
router.put('/services/:id', requireAdmin, async (req, res) => {
  try {
    const service = await dbHelper.updateService(req.params.id, req.body);
    if (!service) return res.status(404).json({ error: 'Service not found.' });
    return res.json(service);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to update service.' });
  }
});

// DELETE /api/services/:id (Admin)
router.delete('/services/:id', requireAdmin, async (req, res) => {
  try {
    const service = await dbHelper.deleteService(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found.' });
    return res.json({ message: 'Service deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete service.' });
  }
});

/* ==========================================================================
   TESTIMONIALS ROUTES
   ========================================================================== */

// GET /api/testimonials
router.get('/testimonials', async (req, res) => {
  try {
    const testimonials = await dbHelper.getTestimonials();
    return res.json(testimonials);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve testimonials.' });
  }
});

// POST /api/testimonials (Admin)
router.post('/testimonials', requireAdmin, async (req, res) => {
  try {
    const testimonial = await dbHelper.createTestimonial(req.body);
    return res.status(201).json(testimonial);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to create testimonial.' });
  }
});

// PUT /api/testimonials/:id (Admin)
router.put('/testimonials/:id', requireAdmin, async (req, res) => {
  try {
    const testimonial = await dbHelper.updateTestimonial(req.params.id, req.body);
    if (!testimonial) return res.status(404).json({ error: 'Testimonial not found.' });
    return res.json(testimonial);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to update testimonial.' });
  }
});

// DELETE /api/testimonials/:id (Admin)
router.delete('/testimonials/:id', requireAdmin, async (req, res) => {
  try {
    const testimonial = await dbHelper.deleteTestimonial(req.params.id);
    if (!testimonial) return res.status(404).json({ error: 'Testimonial not found.' });
    return res.json({ message: 'Testimonial deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete testimonial.' });
  }
});

/* ==========================================================================
   PRICING ROUTES
   ========================================================================== */

// GET /api/pricing
router.get('/pricing', async (req, res) => {
  try {
    const pricing = await dbHelper.getPricing();
    return res.json(pricing);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve pricing.' });
  }
});

// POST /api/pricing (Admin)
router.post('/pricing', requireAdmin, async (req, res) => {
  try {
    const pricing = await dbHelper.createPricing(req.body);
    return res.status(201).json(pricing);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to create pricing plan.' });
  }
});

// PUT /api/pricing/:id (Admin)
router.put('/pricing/:id', requireAdmin, async (req, res) => {
  try {
    const pricing = await dbHelper.updatePricing(req.params.id, req.body);
    if (!pricing) return res.status(404).json({ error: 'Pricing plan not found.' });
    return res.json(pricing);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to update pricing plan.' });
  }
});

// DELETE /api/pricing/:id (Admin)
router.delete('/pricing/:id', requireAdmin, async (req, res) => {
  try {
    const pricing = await dbHelper.deletePricing(req.params.id);
    if (!pricing) return res.status(404).json({ error: 'Pricing plan not found.' });
    return res.json({ message: 'Pricing plan deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete pricing plan.' });
  }
});

/* ==========================================================================
   MESSAGES ROUTES
   ========================================================================== */

// POST /api/messages - Submit message (Public contact form)
router.post('/messages', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    const newMessage = await dbHelper.createMessage({ name, email, message });
    return res.status(201).json({ message: 'Message sent successfully.' });
  } catch (error) {
    console.error('Submit message error:', error);
    return res.status(500).json({ error: 'Failed to send message. Please try again later.' });
  }
});

// GET /api/messages - List messages (Admin only)
router.get('/messages', requireAdmin, async (req, res) => {
  try {
    const messages = await dbHelper.getMessages();
    return res.json(messages);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve messages.' });
  }
});

// PUT /api/messages/:id - Mark message as read/unread (Admin only)
router.put('/messages/:id', requireAdmin, async (req, res) => {
  try {
    const message = await dbHelper.updateMessage(req.params.id, req.body);
    if (!message) return res.status(404).json({ error: 'Message not found.' });
    return res.json(message);
  } catch (error) {
    return res.status(400).json({ error: 'Failed to update message.' });
  }
});

// DELETE /api/messages/:id - Delete message (Admin only)
router.delete('/messages/:id', requireAdmin, async (req, res) => {
  try {
    const message = await dbHelper.deleteMessage(req.params.id);
    if (!message) return res.status(404).json({ error: 'Message not found.' });
    return res.json({ message: 'Message deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete message.' });
  }
});

/* ==========================================================================
   MEDIA LIBRARY ROUTES
   ========================================================================== */

// GET /api/media - Get all uploaded files (Admin only)
router.get('/media', requireAdmin, async (req, res) => {
  try {
    const mediaFiles = await dbHelper.getMedia();
    return res.json(mediaFiles);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve media library.' });
  }
});

// POST /api/media/upload - Upload file (Admin only)
router.post('/media/upload', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    // Store relative path for frontend compatibility
    const relativePath = `/uploads/${req.file.filename}`;

    const media = await dbHelper.createMedia({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      path: relativePath,
      size: req.file.size
    });

    return res.status(201).json(media);
  } catch (error) {
    console.error('File upload error:', error.message);
    return res.status(400).json({ error: error.message || 'File upload failed.' });
  }
});

// DELETE /api/media/:id - Delete file (Admin only)
router.delete('/media/:id', requireAdmin, async (req, res) => {
  try {
    const media = await dbHelper.getMediaById(req.params.id);
    if (!media) return res.status(404).json({ error: 'Media file not found.' });

    // Remove file from file system
    const absolutePath = path.join(__dirname, '../../public', media.path);
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    await dbHelper.deleteMedia(req.params.id);
    return res.json({ message: 'Media file deleted successfully.' });
  } catch (error) {
    console.error('Media delete error:', error);
    return res.status(500).json({ error: 'Failed to delete media.' });
  }
});

/* ==========================================================================
   DASHBOARD STATS
   ========================================================================== */

// GET /api/stats - Gather aggregate counts (Admin only)
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const stats = await dbHelper.getStats();
    return res.json(stats);
  } catch (error) {
    console.error('Stats query error:', error);
    return res.status(500).json({ error: 'Failed to fetch dashboard statistics.' });
  }
});

module.exports = router;
