document.addEventListener('DOMContentLoaded', () => {
  let currentUser = null;
  let activeTab = 'dashboard';

  // Modal elements
  const commonModal = document.getElementById('admin-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  // Media selector modal elements
  const mediaModal = document.getElementById('media-selector-modal');
  const mediaCloseBtn = document.getElementById('media-selector-close');
  const mediaGrid = document.getElementById('media-selector-grid');
  const mediaUploadBtn = document.getElementById('media-selector-upload-btn');
  const mediaFileInput = document.getElementById('media-selector-file-input');
  const mediaUploadStatus = document.getElementById('media-selector-upload-status');
  let activeMediaCallback = null;

  // 1. INITIAL SESSION CHECK & AUTHENTICATION GUARD
  async function checkAuth() {
    try {
      const res = await fetch('/api/auth/status');
      const data = await res.json();
      if (!data.isAuthenticated) {
        window.location.href = '/admin/login.html';
      } else {
        currentUser = data.email;
        document.getElementById('admin-email').innerText = currentUser;
        initDashboard();
      }
    } catch (err) {
      console.error('Session verification error:', err);
      window.location.href = '/admin/login.html';
    }
  }

  // Toast Notification System
  function showToast(message, type = 'success') {
    // Remove existing toast if any
    const existing = document.querySelector('.toast-msg');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast-msg toast-${type}`;
    toast.innerHTML = `
      <i class="bi ${type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'}"></i>
      <span>${message}</span>
    `;
    document.body.appendChild(toast);
    
    // Trigger transition
    setTimeout(() => toast.classList.add('show'), 50);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  }

  // 2. ROUTER & SIDEBAR MANAGER
  function initDashboard() {
    const menuItems = document.querySelectorAll('.menu-item:not(.menu-logout)');
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    
    // Sidebar toggle (Mobile support)
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('active');
      });
    }

    menuItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = item.getAttribute('data-tab');
        
        // Remove active state
        menuItems.forEach(m => m.classList.remove('active'));
        item.classList.add('active');
        
        // Close sidebar on mobile
        sidebar.classList.remove('active');

        // Route to panel
        activeTab = tab;
        renderPanel(tab);
      });
    });

    // Logout trigger
    document.getElementById('logout-button').addEventListener('click', async (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to log out?')) {
        try {
          const res = await fetch('/api/auth/logout', { method: 'POST' });
          if (res.ok) {
            window.location.href = '/admin/login.html';
          }
        } catch (err) {
          showToast('Failed to log out.', 'error');
        }
      }
    });

    // Close modals triggers
    modalCloseBtn.addEventListener('click', () => commonModal.classList.remove('open'));
    mediaCloseBtn.addEventListener('click', () => mediaModal.classList.remove('open'));
    
    // Check for unread messages badge updates
    updateUnreadBadge();
    
    // Load initial panel
    renderPanel('dashboard');
  }

  async function updateUnreadBadge() {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        const unreadCount = data.messages.unread;
        const badge = document.getElementById('unread-count');
        if (badge) {
          if (unreadCount > 0) {
            badge.innerText = unreadCount;
            badge.style.display = 'inline-block';
          } else {
            badge.style.display = 'none';
          }
        }
      }
    } catch (err) {
      console.warn('Unable to query stats for unread badge.');
    }
  }

  // 3. RENDER PANELS SWITCHER
  function renderPanel(tab) {
    const pane = document.getElementById('dynamic-pane');
    const titleEl = document.getElementById('page-title');
    
    // Format header title text
    const displayTitles = {
      'dashboard': 'Dashboard Overview',
      'messages': 'Inquiries & Messages',
      'projects': 'Manage Projects',
      'skills': 'Manage Skills',
      'services': 'Manage Services',
      'testimonials': 'Manage Testimonials',
      'pricing': 'Pricing Packages',
      'media': 'Media Library',
      'content': 'Hero & About Content Editor',
      'contact-settings': 'Contact Settings Editor',
      'social': 'Social Media Accounts',
      'settings': 'Website Configuration Settings',
      'profile': 'Profile & Security Settings'
    };
    
    titleEl.innerText = displayTitles[tab] || 'CMS Admin';
    
    // Show spinner loader
    pane.innerHTML = `<div class="loader-container"><div class="spinner"></div></div>`;
    
    // Router logic
    switch (tab) {
      case 'dashboard':
        loadDashboardPanel(pane);
        break;
      case 'messages':
        loadMessagesPanel(pane);
        break;
      case 'projects':
        loadProjectsPanel(pane);
        break;
      case 'skills':
        loadSkillsPanel(pane);
        break;
      case 'services':
        loadServicesPanel(pane);
        break;
      case 'testimonials':
        loadTestimonialsPanel(pane);
        break;
      case 'pricing':
        loadPricingPanel(pane);
        break;
      case 'media':
        loadMediaPanel(pane);
        break;
      case 'content':
        loadContentEditorPanel(pane);
        break;
      case 'contact-settings':
        loadContactSettingsPanel(pane);
        break;
      case 'social':
        loadSocialSettingsPanel(pane);
        break;
      case 'settings':
        loadWebsiteSettingsPanel(pane);
        break;
      case 'profile':
        loadProfileSettingsPanel(pane);
        break;
    }
    
    // Update badge count when navigating
    updateUnreadBadge();
  }

  /* ==========================================================================
     DASHBOARD OVERVIEW PANEL
     ========================================================================== */
  async function loadDashboardPanel(container) {
    try {
      const statsRes = await fetch('/api/stats');
      const stats = await statsRes.json();
      
      const msgRes = await fetch('/api/messages');
      const messages = await msgRes.json();
      const recentMessages = messages.slice(0, 5); // display top 5 messages

      container.innerHTML = `
        <!-- Stats Widgets -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon"><i class="bi bi-envelope"></i></div>
            <div class="stat-info">
              <h4>Messages</h4>
              <div class="stat-value">${stats.messages.total}</div>
              <span class="stat-subtext">${stats.messages.unread} unread replies</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="bi bi-kanban"></i></div>
            <div class="stat-info">
              <h4>Projects</h4>
              <div class="stat-value">${stats.projects.total}</div>
              <span class="stat-subtext">${stats.projects.live} live projects</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="bi bi-eye"></i></div>
            <div class="stat-info">
              <h4>Total Visitors</h4>
              <div class="stat-value">${stats.visitors.total}</div>
              <span class="stat-subtext">All-time portal hits</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="bi bi-graph-up-arrow"></i></div>
            <div class="stat-info">
              <h4>Monthly Hits</h4>
              <div class="stat-value">${stats.visitors.monthly}</div>
              <span class="stat-subtext">Current calendar month</span>
            </div>
          </div>
        </div>

        <div class="dashboard-split">
          <!-- Recent Messages Card -->
          <div class="panel-card">
            <div class="panel-header">
              <h3 class="panel-title"><i class="bi bi-envelope-paper"></i> Recent Contact Forms</h3>
              <a href="#" class="btn btn-secondary btn-sm" onclick="document.querySelector('[data-tab=messages]').click()">All Messages</a>
            </div>
            <div class="table-wrapper">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Sender</th>
                    <th>Snippet</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${recentMessages.length === 0 ? `<tr><td colspan="4" style="text-align:center;">No messages received.</td></tr>` : 
                    recentMessages.map(msg => `
                      <tr class="${msg.isRead ? '' : 'unread-row'}">
                        <td>${new Date(msg.createdAt).toLocaleDateString()}</td>
                        <td>${msg.name}</td>
                        <td><div class="message-preview">${msg.message}</div></td>
                        <td>${msg.isRead ? '<span style="color:#9CA3AF">Read</span>' : '<span style="color:#EF4444; font-weight:bold;">New</span>'}</td>
                      </tr>
                    `).join('')
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Quick Activity Feed -->
          <div class="panel-card">
            <div class="panel-header">
              <h3 class="panel-title"><i class="bi bi-lightning-charge"></i> System Logs</h3>
            </div>
            <div class="activity-feed">
              <div class="activity-item">
                <div class="activity-badge"><i class="bi bi-check-circle"></i></div>
                <div class="activity-details">
                  <p>Database connected & initialized</p>
                  <span>Mongoose active session</span>
                </div>
              </div>
              <div class="activity-item">
                <div class="activity-badge"><i class="bi bi-shield-check"></i></div>
                <div class="activity-details">
                  <p>Administrator session authenticated</p>
                  <span>Status code 200 OK</span>
                </div>
              </div>
              <div class="activity-item">
                <div class="activity-badge"><i class="bi bi-file-earmark-code"></i></div>
                <div class="activity-details">
                  <p>Auto-Seeding Completed</p>
                  <span>Initial portfolios loaded</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<div class="error-msg" style="display:flex">Failed to load statistics from API.</div>`;
    }
  }

  /* ==========================================================================
     MESSAGES MANAGEMENT
     ========================================================================== */
  async function loadMessagesPanel(container) {
    try {
      const res = await fetch('/api/messages');
      const messages = await res.json();
      
      container.innerHTML = `
        <div class="panel-card">
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Client Name</th>
                  <th>Client Email</th>
                  <th>Full Message Context</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${messages.length === 0 ? `<tr><td colspan="5" style="text-align:center;">No inquiries found.</td></tr>` : 
                  messages.map(msg => `
                    <tr class="${msg.isRead ? '' : 'unread-row'}" id="msg-row-${msg._id}">
                      <td style="white-space:nowrap">${new Date(msg.createdAt).toLocaleString()}</td>
                      <td>${msg.name}</td>
                      <td><a href="mailto:${msg.email}" style="color:var(--primary-purple); text-decoration:underline;">${msg.email}</a></td>
                      <td><div style="max-width: 400px; white-space: pre-wrap; font-size:0.88rem;">${msg.message}</div></td>
                      <td class="table-actions">
                        ${msg.isRead ? '' : `<button class="btn btn-primary btn-sm btn-icon read-btn" data-id="${msg._id}" title="Mark Read"><i class="bi bi-check-lg"></i></button>`}
                        <button class="btn btn-danger btn-sm btn-icon delete-btn" data-id="${msg._id}" title="Delete Message"><i class="bi bi-trash"></i></button>
                      </td>
                    </tr>
                  `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      // Setup actions
      container.querySelectorAll('.read-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-id');
          try {
            const r = await fetch(`/api/messages/${id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ isRead: true })
            });
            if (r.ok) {
              showToast('Message marked as read.');
              renderPanel('messages');
            }
          } catch (err) {
            showToast('Failed to update message.', 'error');
          }
        });
      });

      container.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Delete this message permanently?')) {
            const id = btn.getAttribute('data-id');
            try {
              const r = await fetch(`/api/messages/${id}`, { method: 'DELETE' });
              if (r.ok) {
                showToast('Message deleted.');
                renderPanel('messages');
              }
            } catch (err) {
              showToast('Failed to delete message.', 'error');
            }
          }
        });
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg" style="display:flex">Failed to load messages from server.</div>`;
    }
  }

  /* ==========================================================================
     PROJECTS CRUD PANEL
     ========================================================================== */
  async function loadProjectsPanel(container) {
    try {
      const res = await fetch('/api/projects');
      const projects = await res.json();

      container.innerHTML = `
        <div class="panel-card">
          <div class="panel-header">
            <h3 class="panel-title"><i class="bi bi-kanban"></i> Project Catalog</h3>
            <button class="btn btn-primary" id="add-project-btn"><i class="bi bi-plus-lg"></i> Add New Project</button>
          </div>
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Technologies</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${projects.length === 0 ? `<tr><td colspan="6" style="text-align:center;">No projects configured. Click add above.</td></tr>` : 
                  projects.map(p => `
                    <tr>
                      <td>${p.order}</td>
                      <td><img src="${p.image || '/img/portfolio_mockup.svg'}" class="media-thumbnail-small" onerror="this.src='/img/portfolio_mockup.svg'"></td>
                      <td style="font-weight:600">${p.title}</td>
                      <td>${p.technologies.map(t => `<span class="tech-tag" style="margin-right:2px; font-size:0.75rem">${t}</span>`).join('')}</td>
                      <td><span class="badge-status ${p.status.toLowerCase().includes('coming') ? 'coming' : (p.status.toLowerCase() === 'draft' ? 'draft' : 'live')}">${p.status}</span></td>
                      <td class="table-actions">
                        <button class="btn btn-secondary btn-sm edit-proj-btn" data-proj='${JSON.stringify(p).replace(/'/g, "&apos;")}'>Edit</button>
                        <button class="btn btn-danger btn-sm delete-proj-btn" data-id="${p._id}">Delete</button>
                      </td>
                    </tr>
                  `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      // Add Project
      document.getElementById('add-project-btn').addEventListener('click', () => {
        openProjectModal();
      });

      // Edit Project
      container.querySelectorAll('.edit-proj-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const proj = JSON.parse(btn.getAttribute('data-proj'));
          openProjectModal(proj);
        });
      });

      // Delete Project
      container.querySelectorAll('.delete-proj-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Delete this project permanently?')) {
            const id = btn.getAttribute('data-id');
            try {
              const r = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
              if (r.ok) {
                showToast('Project deleted successfully.');
                renderPanel('projects');
              }
            } catch (err) {
              showToast('Failed to delete project.', 'error');
            }
          }
        });
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg" style="display:flex">Failed to load projects.</div>`;
    }
  }

  function openProjectModal(p = null) {
    const isEdit = !!p;
    modalTitle.innerText = isEdit ? 'Edit Project Details' : 'Add New Project';
    
    modalBody.innerHTML = `
      <form id="project-form" class="admin-form">
        <div class="form-group">
          <label for="p-title">Project Title</label>
          <input type="text" id="p-title" value="${p ? p.title : ''}" required placeholder="e.g. Portfolio Website">
        </div>
        
        <div class="form-group">
          <label for="p-desc">Description</label>
          <textarea id="p-desc" rows="3" required placeholder="Describe what this project is about...">${p ? p.description : ''}</textarea>
        </div>
        
        <div class="form-group">
          <label>Project Card Image</label>
          <div class="image-input-picker">
            <div class="image-picker-preview" id="p-preview-container">
              ${p && p.image ? `<img src="${p.image}">` : `<i class="bi bi-image"></i>`}
            </div>
            <input type="text" id="p-image" style="flex-grow:1" value="${p ? p.image : ''}" placeholder="/img/portfolio_mockup.svg">
            <button type="button" class="btn btn-secondary" id="p-choose-media-btn">Choose Image</button>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="p-url">Project Action URL</label>
            <input type="text" id="p-url" value="${p ? p.url : ''}" placeholder="https://demo.syntaxmz.com">
          </div>
          <div class="form-group">
            <label for="p-status">Status</label>
            <select id="p-status">
              <option value="Live" ${p && p.status === 'Live' ? 'selected' : ''}>Live</option>
              <option value="Coming Soon" ${p && p.status === 'Coming Soon' ? 'selected' : ''}>Coming Soon</option>
              <option value="Draft" ${p && p.status === 'Draft' ? 'selected' : ''}>Draft</option>
            </select>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="p-tech">Technologies (Comma-separated)</label>
            <input type="text" id="p-tech" value="${p ? p.technologies.join(', ') : ''}" placeholder="HTML, CSS, JavaScript">
          </div>
          <div class="form-group">
            <label for="p-order">Order Sequence</label>
            <input type="number" id="p-order" value="${p ? p.order : 0}" min="0">
          </div>
        </div>

        <div class="form-actions-bar">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('admin-modal').classList.remove('open')">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>
    `;

    // Connect image library popup helper
    document.getElementById('p-choose-media-btn').addEventListener('click', () => {
      openMediaSelector((selectedPath) => {
        document.getElementById('p-image').value = selectedPath;
        document.getElementById('p-preview-container').innerHTML = `<img src="${selectedPath}">`;
      });
    });

    const form = document.getElementById('project-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const payload = {
        title: document.getElementById('p-title').value,
        description: document.getElementById('p-desc').value,
        image: document.getElementById('p-image').value,
        url: document.getElementById('p-url').value,
        status: document.getElementById('p-status').value,
        technologies: document.getElementById('p-tech').value.split(',').map(s => s.trim()).filter(s => s !== ''),
        order: parseInt(document.getElementById('p-order').value) || 0
      };

      const url = isEdit ? `/api/projects/${p._id}` : '/api/projects';
      const method = isEdit ? 'PUT' : 'POST';

      try {
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast(isEdit ? 'Project updated successfully.' : 'Project created successfully.');
          commonModal.classList.remove('open');
          renderPanel('projects');
        } else {
          showToast('Failed to save project.', 'error');
        }
      } catch (err) {
        showToast('Connection error while saving project.', 'error');
      }
    });

    commonModal.classList.add('open');
  }

  /* ==========================================================================
     SKILLS CRUD PANEL
     ========================================================================== */
  async function loadSkillsPanel(container) {
    try {
      const res = await fetch('/api/skills');
      const skills = await res.json();

      container.innerHTML = `
        <div class="panel-card">
          <div class="panel-header">
            <h3 class="panel-title"><i class="bi bi-bar-chart-steps"></i> Skills Inventory</h3>
            <button class="btn btn-primary" id="add-skill-btn"><i class="bi bi-plus-lg"></i> Add New Skill</button>
          </div>
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Skill Name</th>
                  <th>Percentage Value</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${skills.length === 0 ? `<tr><td colspan="4" style="text-align:center;">No skills defined.</td></tr>` : 
                  skills.map(s => `
                    <tr>
                      <td>${s.order}</td>
                      <td style="font-weight:600">${s.name}</td>
                      <td>
                        <div style="display:flex; align-items:center; gap:0.8rem">
                          <span style="min-width:35px">${s.percentage}%</span>
                          <div style="flex-grow:1; max-width: 150px; height: 6px; background:#E5E7EB; border-radius:3px; overflow:hidden">
                            <div style="width:${s.percentage}%; height:100%; background:var(--primary-purple); border-radius:3px"></div>
                          </div>
                        </div>
                      </td>
                      <td class="table-actions">
                        <button class="btn btn-secondary btn-sm edit-skill-btn" data-skill='${JSON.stringify(s)}'>Edit</button>
                        <button class="btn btn-danger btn-sm delete-skill-btn" data-id="${s._id}">Delete</button>
                      </td>
                    </tr>
                  `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('add-skill-btn').addEventListener('click', () => openSkillModal());
      
      container.querySelectorAll('.edit-skill-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = JSON.parse(btn.getAttribute('data-skill'));
          openSkillModal(s);
        });
      });

      container.querySelectorAll('.delete-skill-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Delete this skill?')) {
            const id = btn.getAttribute('data-id');
            try {
              const r = await fetch(`/api/skills/${id}`, { method: 'DELETE' });
              if (r.ok) {
                showToast('Skill deleted.');
                renderPanel('skills');
              }
            } catch (err) {
              showToast('Delete failed.', 'error');
            }
          }
        });
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg">Failed to query skills.</div>`;
    }
  }

  function openSkillModal(s = null) {
    const isEdit = !!s;
    modalTitle.innerText = isEdit ? 'Edit Skill' : 'Create New Skill';
    
    modalBody.innerHTML = `
      <form id="skill-form" class="admin-form">
        <div class="form-group">
          <label for="sk-name">Skill Name</label>
          <input type="text" id="sk-name" value="${s ? s.name : ''}" required placeholder="HTML, JavaScript, etc.">
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label for="sk-percentage">Percentage (0 - 100)</label>
            <input type="number" id="sk-percentage" value="${s ? s.percentage : 90}" min="0" max="100" required>
          </div>
          <div class="form-group">
            <label for="sk-order">Order</label>
            <input type="number" id="sk-order" value="${s ? s.order : 0}" min="0">
          </div>
        </div>
        <div class="form-actions-bar">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('admin-modal').classList.remove('open')">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Skill</button>
        </div>
      </form>
    `;

    const form = document.getElementById('skill-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const payload = {
        name: document.getElementById('sk-name').value,
        percentage: parseInt(document.getElementById('sk-percentage').value) || 0,
        order: parseInt(document.getElementById('sk-order').value) || 0
      };

      const url = isEdit ? `/api/skills/${s._id}` : '/api/skills';
      const method = isEdit ? 'PUT' : 'POST';

      try {
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast(isEdit ? 'Skill updated.' : 'Skill added.');
          commonModal.classList.remove('open');
          renderPanel('skills');
        } else {
          showToast('Failed to save skill.', 'error');
        }
      } catch (err) {
        showToast('Error during request.', 'error');
      }
    });

    commonModal.classList.add('open');
  }

  /* ==========================================================================
     SERVICES CRUD PANEL
     ========================================================================== */
  async function loadServicesPanel(container) {
    try {
      const res = await fetch('/api/services');
      const services = await res.json();

      container.innerHTML = `
        <div class="panel-card">
          <div class="panel-header">
            <h3 class="panel-title"><i class="bi bi-grid-3x3-gap"></i> Service Offerings</h3>
            <button class="btn btn-primary" id="add-srv-btn"><i class="bi bi-plus-lg"></i> Add Service</button>
          </div>
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Icon Key</th>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${services.length === 0 ? `<tr><td colspan="5" style="text-align:center;">No services loaded.</td></tr>` : 
                  services.map(s => `
                    <tr>
                      <td>${s.order}</td>
                      <td><i class="bi bi-${s.icon}" style="font-size:1.3rem; color:var(--primary-purple)"></i> (${s.icon})</td>
                      <td style="font-weight:600">${s.title}</td>
                      <td><div style="max-width:320px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${s.description}</div></td>
                      <td class="table-actions">
                        <button class="btn btn-secondary btn-sm edit-srv-btn" data-srv='${JSON.stringify(s).replace(/'/g, "&apos;")}'>Edit</button>
                        <button class="btn btn-danger btn-sm delete-srv-btn" data-id="${s._id}">Delete</button>
                      </td>
                    </tr>
                  `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('add-srv-btn').addEventListener('click', () => openServiceModal());
      
      container.querySelectorAll('.edit-srv-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = JSON.parse(btn.getAttribute('data-srv'));
          openServiceModal(s);
        });
      });

      container.querySelectorAll('.delete-srv-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Delete this service?')) {
            const id = btn.getAttribute('data-id');
            try {
              const r = await fetch(`/api/services/${id}`, { method: 'DELETE' });
              if (r.ok) {
                showToast('Service deleted.');
                renderPanel('services');
              }
            } catch (err) {
              showToast('Delete failed.', 'error');
            }
          }
        });
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg">Failed to query services.</div>`;
    }
  }

  function openServiceModal(s = null) {
    const isEdit = !!s;
    modalTitle.innerText = isEdit ? 'Edit Service' : 'Add New Service';
    
    // Standard icon options
    const icons = ['person-badge', 'briefcase', 'lightning-charge', 'cpu', 'palette', 'tools', 'globe', 'laptop', 'activity', 'award'];

    modalBody.innerHTML = `
      <form id="srv-form" class="admin-form">
        <div class="form-group">
          <label for="srv-title">Service Title</label>
          <input type="text" id="srv-title" value="${s ? s.title : ''}" required placeholder="e.g. Portfolio Development">
        </div>
        <div class="form-group">
          <label for="srv-desc">Service Description</label>
          <textarea id="srv-desc" rows="3" required placeholder="Describe details of the service plan...">${s ? s.description : ''}</textarea>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label for="srv-icon">Visual Icon</label>
            <select id="srv-icon">
              ${icons.map(ic => `<option value="${ic}" ${s && s.icon === ic ? 'selected' : ''}>${ic}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="srv-order">Order</label>
            <input type="number" id="srv-order" value="${s ? s.order : 0}" min="0">
          </div>
        </div>
        <div class="form-actions-bar">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('admin-modal').classList.remove('open')">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Service</button>
        </div>
      </form>
    `;

    const form = document.getElementById('srv-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const payload = {
        title: document.getElementById('srv-title').value,
        description: document.getElementById('srv-desc').value,
        icon: document.getElementById('srv-icon').value,
        order: parseInt(document.getElementById('srv-order').value) || 0
      };

      const url = isEdit ? `/api/services/${s._id}` : '/api/services';
      const method = isEdit ? 'PUT' : 'POST';

      try {
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast(isEdit ? 'Service updated.' : 'Service added.');
          commonModal.classList.remove('open');
          renderPanel('services');
        } else {
          showToast('Failed to save service.', 'error');
        }
      } catch (err) {
        showToast('Error saving service.', 'error');
      }
    });

    commonModal.classList.add('open');
  }

  /* ==========================================================================
     TESTIMONIALS PANEL
     ========================================================================== */
  async function loadTestimonialsPanel(container) {
    try {
      const res = await fetch('/api/testimonials');
      const testimonials = await res.json();

      container.innerHTML = `
        <div class="panel-card">
          <div class="panel-header">
            <h3 class="panel-title"><i class="bi bi-chat-square-quote"></i> Customer Testimonials</h3>
            <button class="btn btn-primary" id="add-test-btn"><i class="bi bi-plus-lg"></i> Add Review</button>
          </div>
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Profession</th>
                  <th>Rating</th>
                  <th>Review Text</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${testimonials.length === 0 ? `<tr><td colspan="5" style="text-align:center;">No testimonials added yet.</td></tr>` : 
                  testimonials.map(t => `
                    <tr>
                      <td style="font-weight:600">
                        <div style="display:flex; align-items:center; gap:0.5rem">
                          ${t.image ? `<img src="${t.image}" style="width:28px;height:28px;border-radius:50%;object-fit:cover">` : `<div style="width:28px;height:28px;border-radius:50%;background:#E5E7EB;display:flex;justify-content:center;align-items:center;font-size:0.75rem;font-weight:bold">${t.clientName[0]}</div>`}
                          <span>${t.clientName}</span>
                        </div>
                      </td>
                      <td>${t.profession}</td>
                      <td style="color:#F59E0B">${'★'.repeat(t.rating)}</td>
                      <td><div style="max-width:300px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">"${t.review}"</div></td>
                      <td class="table-actions">
                        <button class="btn btn-secondary btn-sm edit-test-btn" data-test='${JSON.stringify(t).replace(/'/g, "&apos;")}'>Edit</button>
                        <button class="btn btn-danger btn-sm delete-test-btn" data-id="${t._id}">Delete</button>
                      </td>
                    </tr>
                  `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('add-test-btn').addEventListener('click', () => openTestimonialModal());
      
      container.querySelectorAll('.edit-test-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const t = JSON.parse(btn.getAttribute('data-test'));
          openTestimonialModal(t);
        });
      });

      container.querySelectorAll('.delete-test-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Delete this testimonial?')) {
            const id = btn.getAttribute('data-id');
            try {
              const r = await fetch(`/api/testimonials/${id}`, { method: 'DELETE' });
              if (r.ok) {
                showToast('Testimonial deleted.');
                renderPanel('testimonials');
              }
            } catch (err) {
              showToast('Delete failed.', 'error');
            }
          }
        });
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg">Failed to query reviews.</div>`;
    }
  }

  function openTestimonialModal(t = null) {
    const isEdit = !!t;
    modalTitle.innerText = isEdit ? 'Edit Testimonial' : 'Add Testimonial';
    
    modalBody.innerHTML = `
      <form id="test-form" class="admin-form">
        <div class="form-row-2">
          <div class="form-group">
            <label for="t-name">Client Name</label>
            <input type="text" id="t-name" value="${t ? t.clientName : ''}" required placeholder="Sarah Jenkins">
          </div>
          <div class="form-group">
            <label for="t-prof">Client Profession</label>
            <input type="text" id="t-prof" value="${t ? t.profession : ''}" placeholder="Product Manager at TechHub">
          </div>
        </div>
        
        <div class="form-group">
          <label for="t-rev">Review</label>
          <textarea id="t-rev" rows="3" required placeholder="Enter client experience feedback...">${t ? t.review : ''}</textarea>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="t-rating">Star Rating (1 - 5)</label>
            <input type="number" id="t-rating" value="${t ? t.rating : 5}" min="1" max="5" required>
          </div>
          <div class="form-group">
            <label>Client Photo</label>
            <div class="image-input-picker">
              <div class="image-picker-preview" id="t-preview-container">
                ${t && t.image ? `<img src="${t.image}">` : `<i class="bi bi-person"></i>`}
              </div>
              <input type="text" id="t-image" style="flex-grow:1" value="${t ? t.image : ''}" placeholder="/uploads/client.jpg">
              <button type="button" class="btn btn-secondary" id="t-choose-media-btn">Choose</button>
            </div>
          </div>
        </div>

        <div class="form-actions-bar">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('admin-modal').classList.remove('open')">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Testimonial</button>
        </div>
      </form>
    `;

    document.getElementById('t-choose-media-btn').addEventListener('click', () => {
      openMediaSelector((selectedPath) => {
        document.getElementById('t-image').value = selectedPath;
        document.getElementById('t-preview-container').innerHTML = `<img src="${selectedPath}">`;
      });
    });

    const form = document.getElementById('test-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const payload = {
        clientName: document.getElementById('t-name').value,
        profession: document.getElementById('t-prof').value,
        review: document.getElementById('t-rev').value,
        rating: parseInt(document.getElementById('t-rating').value) || 5,
        image: document.getElementById('t-image').value
      };

      const url = isEdit ? `/api/testimonials/${t._id}` : '/api/testimonials';
      const method = isEdit ? 'PUT' : 'POST';

      try {
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast(isEdit ? 'Testimonial updated.' : 'Testimonial added.');
          commonModal.classList.remove('open');
          renderPanel('testimonials');
        } else {
          showToast('Failed to save testimonial.', 'error');
        }
      } catch (err) {
        showToast('Error processing request.', 'error');
      }
    });

    commonModal.classList.add('open');
  }

  /* ==========================================================================
     PRICING PACKAGES PANEL
     ========================================================================== */
  async function loadPricingPanel(container) {
    try {
      const res = await fetch('/api/pricing');
      const pricing = await res.json();

      container.innerHTML = `
        <div class="panel-card">
          <div class="panel-header">
            <h3 class="panel-title"><i class="bi bi-tags"></i> Pricing Plans</h3>
            <button class="btn btn-primary" id="add-price-btn"><i class="bi bi-plus-lg"></i> Add Plan</button>
          </div>
          <div class="table-wrapper">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Plan Title</th>
                  <th>Price Tag</th>
                  <th>Billing Unit</th>
                  <th>Features count</th>
                  <th>Recommended</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${pricing.length === 0 ? `<tr><td colspan="7" style="text-align:center;">No pricing schemes loaded.</td></tr>` : 
                  pricing.map(p => `
                    <tr>
                      <td>${p.order}</td>
                      <td style="font-weight:600">${p.title}</td>
                      <td>${p.price}</td>
                      <td>${p.period}</td>
                      <td>${p.features.length} features</td>
                      <td>${p.isFeatured ? '<span class="badge-status live">Yes</span>' : '<span style="color:#9CA3AF">No</span>'}</td>
                      <td class="table-actions">
                        <button class="btn btn-secondary btn-sm edit-price-btn" data-price='${JSON.stringify(p).replace(/'/g, "&apos;")}'>Edit</button>
                        <button class="btn btn-danger btn-sm delete-price-btn" data-id="${p._id}">Delete</button>
                      </td>
                    </tr>
                  `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('add-price-btn').addEventListener('click', () => openPricingModal());
      
      container.querySelectorAll('.edit-price-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = JSON.parse(btn.getAttribute('data-price'));
          openPricingModal(p);
        });
      });

      container.querySelectorAll('.delete-price-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (confirm('Delete this plan?')) {
            const id = btn.getAttribute('data-id');
            try {
              const r = await fetch(`/api/pricing/${id}`, { method: 'DELETE' });
              if (r.ok) {
                showToast('Plan deleted.');
                renderPanel('pricing');
              }
            } catch (err) {
              showToast('Delete failed.', 'error');
            }
          }
        });
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg">Failed to query pricing plans.</div>`;
    }
  }

  function openPricingModal(p = null) {
    const isEdit = !!p;
    modalTitle.innerText = isEdit ? 'Edit Pricing Details' : 'Create Pricing Plan';
    
    modalBody.innerHTML = `
      <form id="price-form" class="admin-form">
        <div class="form-row-3">
          <div class="form-group">
            <label for="pr-title">Plan Name</label>
            <input type="text" id="pr-title" value="${p ? p.title : ''}" required placeholder="e.g. Standard">
          </div>
          <div class="form-group">
            <label for="pr-price">Price Tag</label>
            <input type="text" id="pr-price" value="${p ? p.price : '$499'}" required placeholder="e.g. $499 or Custom">
          </div>
          <div class="form-group">
            <label for="pr-period">Billing Unit</label>
            <input type="text" id="pr-period" value="${p ? p.period : 'project'}" placeholder="e.g. project or monthly">
          </div>
        </div>
        
        <div class="form-group">
          <label for="pr-feats">Features List (One feature per line)</label>
          <textarea id="pr-feats" rows="4" placeholder="Responsive Layout&#10;Contact Form Setup&#10;SEO Optimization">${p ? p.features.join('\n') : ''}</textarea>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="pr-featured">Highlight plan? (Recommended Badge)</label>
            <select id="pr-featured">
              <option value="false" ${p && !p.isFeatured ? 'selected' : ''}>No</option>
              <option value="true" ${p && p.isFeatured ? 'selected' : ''}>Yes (Standard highlighted)</option>
            </select>
          </div>
          <div class="form-group">
            <label for="pr-order">Order sequence</label>
            <input type="number" id="pr-order" value="${p ? p.order : 0}" min="0">
          </div>
        </div>

        <div class="form-actions-bar">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('admin-modal').classList.remove('open')">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Pricing</button>
        </div>
      </form>
    `;

    const form = document.getElementById('price-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const payload = {
        title: document.getElementById('pr-title').value,
        price: document.getElementById('pr-price').value,
        period: document.getElementById('pr-period').value,
        features: document.getElementById('pr-feats').value.split('\n').map(f => f.trim()).filter(f => f !== ''),
        isFeatured: document.getElementById('pr-featured').value === 'true',
        order: parseInt(document.getElementById('pr-order').value) || 0
      };

      const url = isEdit ? `/api/pricing/${p._id}` : '/api/pricing';
      const method = isEdit ? 'PUT' : 'POST';

      try {
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast(isEdit ? 'Pricing updated.' : 'Pricing created.');
          commonModal.classList.remove('open');
          renderPanel('pricing');
        } else {
          showToast('Failed to save plan.', 'error');
        }
      } catch (err) {
        showToast('Error request failed.', 'error');
      }
    });

    commonModal.classList.add('open');
  }

  /* ==========================================================================
     MEDIA LIBRARY PANEL
     ========================================================================== */
  async function loadMediaPanel(container) {
    try {
      const res = await fetch('/api/media');
      const mediaFiles = await res.json();

      container.innerHTML = `
        <div class="panel-card">
          <div class="panel-header">
            <h3 class="panel-title"><i class="bi bi-cloud-arrow-up"></i> Upload Media Asset</h3>
          </div>
          <!-- Silent file input -->
          <input type="file" id="media-upload-input" style="display:none;" accept="image/*">
          <div class="media-upload-area" id="media-dropzone">
            <i class="bi bi-cloud-upload"></i>
            <h3>Click or Drag & Drop File Here</h3>
            <p>Supports PNG, JPG, JPEG, SVG, WebP, ICO up to 10MB</p>
            <div id="media-upload-progress" class="upload-status-text" style="margin-top:1rem"></div>
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-header">
            <h3 class="panel-title"><i class="bi bi-images"></i> Stored Images (${mediaFiles.length})</h3>
          </div>
          <div class="media-grid">
            ${mediaFiles.length === 0 ? `<div style="grid-column: span 6; text-align:center; padding: 2rem; color:var(--text-light)">No assets stored. Upload files above.</div>` : 
              mediaFiles.map(m => `
                <div class="media-item-card" id="media-card-${m._id}">
                  <img src="${m.path}" class="media-item-img" alt="${m.originalName}">
                  <div class="media-item-actions">
                    <button class="btn btn-primary btn-sm btn-icon copy-url-btn" data-url="${m.path}" title="Copy Path"><i class="bi bi-copy"></i></button>
                    <button class="btn btn-danger btn-sm btn-icon delete-media-btn" data-id="${m._id}" title="Delete"><i class="bi bi-trash"></i></button>
                  </div>
                </div>
              `).join('')
            }
          </div>
        </div>
      `;

      // Setup drag and click triggers
      const dropzone = document.getElementById('media-dropzone');
      const fileInput = document.getElementById('media-upload-input');
      const progressEl = document.getElementById('media-upload-progress');

      dropzone.addEventListener('click', () => fileInput.click());

      fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
          uploadFile(fileInput.files[0], progressEl);
        }
      });

      // Actions on cards
      container.querySelectorAll('.copy-url-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const url = btn.getAttribute('data-url');
          navigator.clipboard.writeText(url);
          showToast('Image path copied to clipboard.');
        });
      });

      container.querySelectorAll('.delete-media-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          if (confirm('Delete this file permanently from disk?')) {
            const id = btn.getAttribute('data-id');
            try {
              const r = await fetch(`/api/media/${id}`, { method: 'DELETE' });
              if (r.ok) {
                showToast('Image deleted.');
                renderPanel('media');
              }
            } catch (err) {
              showToast('Delete failed.', 'error');
            }
          }
        });
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg">Failed to initialize media uploader.</div>`;
    }
  }

  async function uploadFile(file, progressEl) {
    progressEl.innerText = 'Uploading file...';
    
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        showToast('Image uploaded successfully.');
        renderPanel('media');
      } else {
        showToast(data.error || 'Upload failed.', 'error');
        progressEl.innerText = data.error || 'Upload failed.';
      }
    } catch (err) {
      showToast('Connection error during upload.', 'error');
      progressEl.innerText = 'Connection error.';
    }
  }

  // 4. MODULAR MEDIA SELECTOR MODAL (Invoked from other forms)
  async function openMediaSelector(callback) {
    activeMediaCallback = callback;
    mediaGrid.innerHTML = `<div class="loader-container"><div class="spinner"></div></div>`;
    mediaUploadStatus.innerText = '';
    
    try {
      const res = await fetch('/api/media');
      const mediaFiles = await res.json();
      
      mediaGrid.innerHTML = mediaFiles.length === 0 
        ? `<div style="grid-column:span 4;text-align:center;padding:2rem;color:var(--text-light)">No images found in library. Upload one above first!</div>`
        : mediaFiles.map(m => `
            <div class="media-select-card" data-path="${m.path}">
              <img src="${m.path}" alt="${m.originalName}">
            </div>
          `).join('');

      // Setup click select triggers
      mediaGrid.querySelectorAll('.media-select-card').forEach(card => {
        card.addEventListener('click', () => {
          const path = card.getAttribute('data-path');
          if (activeMediaCallback) activeMediaCallback(path);
          mediaModal.classList.remove('open');
        });
      });

      // Bind uploader button inside modal selector
      mediaUploadBtn.onclick = () => mediaFileInput.click();
      
      mediaFileInput.onchange = async () => {
        if (mediaFileInput.files.length > 0) {
          mediaUploadStatus.innerText = 'Uploading...';
          const file = mediaFileInput.files[0];
          const formData = new FormData();
          formData.append('image', file);
          
          try {
            const r = await fetch('/api/media/upload', { method: 'POST', body: formData });
            const data = await r.json();
            if (r.ok) {
              showToast('Uploaded successfully.');
              // Re-open selector to display newly uploaded file
              openMediaSelector(activeMediaCallback);
            } else {
              mediaUploadStatus.innerText = data.error || 'Upload failed.';
            }
          } catch (err) {
            mediaUploadStatus.innerText = 'Upload failed.';
          }
        }
      };

      mediaModal.classList.add('open');

    } catch (err) {
      showToast('Could not load library selector.', 'error');
    }
  }

  /* ==========================================================================
     CMS CONTENT EDITORS (HERO & ABOUT, CONTACT, SOCIAL, SETTINGS)
     ========================================================================== */
  async function loadContentEditorPanel(container) {
    try {
      const res = await fetch('/api/settings');
      const s = await res.json();

      container.innerHTML = `
        <form id="cms-content-form" class="admin-form">
          <!-- HERO EDIT PANEL -->
          <div class="panel-card">
            <div class="panel-header">
              <h3 class="panel-title"><i class="bi bi-house-door"></i> Hero Segment Configuration</h3>
            </div>
            
            <div class="form-row-2">
              <div class="form-group">
                <label for="h-intro">Intro Greeting</label>
                <input type="text" id="h-intro" value="${s.hero.intro}" required>
              </div>
              <div class="form-group">
                <label for="h-name">Owner Name (Large title)</label>
                <input type="text" id="h-name" value="${s.hero.name}" required>
              </div>
            </div>

            <div class="form-group">
              <label for="h-role">Professional Tagline / Role (Bullets separated by •)</label>
              <input type="text" id="h-role" value="${s.hero.role}" required>
            </div>

            <div class="form-group">
              <label for="h-desc">Intro Description</label>
              <textarea id="h-desc" rows="3" required>${s.hero.description}</textarea>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="h-btn-text">CTA Button Title</label>
                <input type="text" id="h-btn-text" value="${s.hero.buttonText}" required>
              </div>
              <div class="form-group">
                <label for="h-btn-url">CTA Button Target Link</label>
                <input type="text" id="h-btn-url" value="${s.hero.buttonUrl}" required>
              </div>
            </div>
          </div>

          <!-- ABOUT ME EDIT PANEL -->
          <div class="panel-card">
            <div class="panel-header">
              <h3 class="panel-title"><i class="bi bi-person-lines-fill"></i> About Me Segment Configuration</h3>
            </div>
            
            <div class="form-group">
              <label for="a-title">Section Main Title</label>
              <input type="text" id="a-title" value="${s.about.title}" required>
            </div>

            <div class="form-group">
              <label for="a-content">Detailed Bio/Introduction</label>
              <textarea id="a-content" rows="5" required>${s.about.content}</textarea>
            </div>

            <div class="form-group">
              <label>Profile Image / Representation</label>
              <div class="image-input-picker">
                <div class="image-picker-preview" id="a-preview-container">
                  ${s.about.image ? `<img src="${s.about.image}">` : `<i class="bi bi-image"></i>`}
                </div>
                <input type="text" id="a-image" style="flex-grow:1" value="${s.about.image || ''}" placeholder="Upload or enter URL">
                <button type="button" class="btn btn-secondary" id="a-choose-media-btn">Choose Image</button>
              </div>
            </div>
          </div>

          <div class="form-actions-bar" style="background:#FFF; padding:1.5rem; border-radius:var(--radius-md); box-shadow:var(--shadow-sm)">
            <button type="submit" class="btn btn-primary btn-lg">Publish Content Changes</button>
          </div>
        </form>
      `;

      document.getElementById('a-choose-media-btn').addEventListener('click', () => {
        openMediaSelector((selectedPath) => {
          document.getElementById('a-image').value = selectedPath;
          document.getElementById('a-preview-container').innerHTML = `<img src="${selectedPath}">`;
        });
      });

      const form = document.getElementById('cms-content-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const payload = {
          hero: {
            intro: document.getElementById('h-intro').value,
            name: document.getElementById('h-name').value,
            role: document.getElementById('h-role').value,
            description: document.getElementById('h-desc').value,
            buttonText: document.getElementById('h-btn-text').value,
            buttonUrl: document.getElementById('h-btn-url').value
          },
          about: {
            title: document.getElementById('a-title').value,
            content: document.getElementById('a-content').value,
            image: document.getElementById('a-image').value
          }
        };

        await saveSettingsPayload(payload);
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg">Error loading CMS content editor.</div>`;
    }
  }

  async function loadContactSettingsPanel(container) {
    try {
      const res = await fetch('/api/settings');
      const s = await res.json();

      container.innerHTML = `
        <form id="contact-settings-form" class="admin-form">
          <div class="panel-card">
            <div class="panel-header">
              <h3 class="panel-title"><i class="bi bi-telephone"></i> Contact Settings</h3>
            </div>
            
            <div class="form-group">
              <label for="c-title">Contact Segment Title</label>
              <input type="text" id="c-title" value="${s.contact.title}" required>
            </div>

            <div class="form-group">
              <label for="c-text">General Contact Introduction Text</label>
              <textarea id="c-text" rows="3" required>${s.contact.text}</textarea>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="c-email">Public Inquiry Email Address</label>
                <input type="email" id="c-email" value="${s.contact.email}" required>
              </div>
              <div class="form-group">
                <label for="c-whatsapp">WhatsApp Phone Number (with Country Code, e.g. 923000000000)</label>
                <input type="text" id="c-whatsapp" value="${s.contact.whatsapp}" required>
              </div>
            </div>
            
            <div class="menu-section">CTA CARD EDIT</div>
            <div class="form-group" style="margin-top:1rem">
              <label for="cta-title">CTA Card Title</label>
              <input type="text" id="cta-title" value="${s.cta.title}" required>
            </div>
            <div class="form-group">
              <label for="cta-desc">CTA Card Description</label>
              <textarea id="cta-desc" rows="2" required>${s.cta.description}</textarea>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="cta-email">CTA Email Me Link</label>
                <input type="email" id="cta-email" value="${s.cta.email}" required>
              </div>
              <div class="form-group">
                <label for="cta-whatsapp">CTA WhatsApp Number</label>
                <input type="text" id="cta-whatsapp" value="${s.cta.whatsapp}" required>
              </div>
            </div>
          </div>

          <div class="form-actions-bar" style="background:#FFF; padding:1.5rem; border-radius:var(--radius-md);">
            <button type="submit" class="btn btn-primary btn-lg">Publish Contact Settings</button>
          </div>
        </form>
      `;

      const form = document.getElementById('contact-settings-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          contact: {
            title: document.getElementById('c-title').value,
            text: document.getElementById('c-text').value,
            email: document.getElementById('c-email').value,
            whatsapp: document.getElementById('c-whatsapp').value
          },
          cta: {
            title: document.getElementById('cta-title').value,
            description: document.getElementById('cta-desc').value,
            email: document.getElementById('cta-email').value,
            whatsapp: document.getElementById('cta-whatsapp').value
          }
        };
        await saveSettingsPayload(payload);
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg">Error.</div>`;
    }
  }

  async function loadSocialSettingsPanel(container) {
    try {
      const res = await fetch('/api/settings');
      const s = await res.json();

      container.innerHTML = `
        <form id="social-settings-form" class="admin-form">
          <div class="panel-card">
            <div class="panel-header">
              <h3 class="panel-title"><i class="bi bi-share"></i> Social Media Links</h3>
            </div>
            
            <div class="form-row-2">
              <div class="form-group">
                <label for="s-linkedin">LinkedIn Profile URL</label>
                <input type="url" id="s-linkedin" value="${s.socials.linkedin || ''}" placeholder="https://linkedin.com/in/... ">
              </div>
              <div class="form-group">
                <label for="s-github">GitHub Profile URL</label>
                <input type="url" id="s-github" value="${s.socials.github || ''}" placeholder="https://github.com/... ">
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="s-instagram">Instagram URL</label>
                <input type="url" id="s-instagram" value="${s.socials.instagram || ''}" placeholder="https://instagram.com/... ">
              </div>
              <div class="form-group">
                <label for="s-facebook">Facebook Profile URL</label>
                <input type="url" id="s-facebook" value="${s.socials.facebook || ''}" placeholder="https://facebook.com/... ">
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="s-snapchat">Snapchat URL</label>
                <input type="url" id="s-snapchat" value="${s.socials.snapchat || ''}" placeholder="https://snapchat.com/add/... ">
              </div>
              <div class="form-group">
                <label for="s-tiktok">TikTok URL</label>
                <input type="url" id="s-tiktok" value="${s.socials.tiktok || ''}" placeholder="https://tiktok.com/... ">
              </div>
            </div>
          </div>

          <div class="form-actions-bar" style="background:#FFF; padding:1.5rem; border-radius:var(--radius-md);">
            <button type="submit" class="btn btn-primary btn-lg">Publish Social Links</button>
          </div>
        </form>
      `;

      const form = document.getElementById('social-settings-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          socials: {
            linkedin: document.getElementById('s-linkedin').value,
            github: document.getElementById('s-github').value,
            instagram: document.getElementById('s-instagram').value,
            facebook: document.getElementById('s-facebook').value,
            snapchat: document.getElementById('s-snapchat').value,
            tiktok: document.getElementById('s-tiktok').value
          }
        };
        await saveSettingsPayload(payload);
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg">Error.</div>`;
    }
  }

  async function loadWebsiteSettingsPanel(container) {
    try {
      const res = await fetch('/api/settings');
      const s = await res.json();

      container.innerHTML = `
        <form id="web-settings-form" class="admin-form">
          <div class="panel-card">
            <div class="panel-header">
              <h3 class="panel-title"><i class="bi bi-gear"></i> Website Configuration</h3>
            </div>
            
            <div class="form-row-2">
              <div class="form-group">
                <label for="w-name">Website Browser Title</label>
                <input type="text" id="w-name" value="${s.websiteName}" required>
              </div>
              <div class="form-group">
                <label for="w-logo">Header Logo Text</label>
                <input type="text" id="w-logo" value="${s.logoText}" required>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="w-color">Primary Theme Color (Hex Code)</label>
                <div style="display:flex; gap:0.5rem">
                  <input type="color" id="w-color-picker" value="${s.colors.primary}" style="width:45px; height:45px; padding:0; border:none; border-radius:4px; cursor:pointer;">
                  <input type="text" id="w-color" value="${s.colors.primary}" required pattern="^#([A-Fa-f0-9]{6})$" placeholder="#7C3AED" style="flex-grow:1">
                </div>
              </div>
              <div class="form-group">
                <label for="w-fav">Favicon Icon URL path</label>
                <input type="text" id="w-fav" value="${s.faviconUrl || '/favicon.ico'}" required>
              </div>
            </div>

            <div class="form-group">
              <label for="w-footer-about">Footer Description Text</label>
              <textarea id="w-footer-about" rows="3" required>${s.footer.aboutText}</textarea>
            </div>
            
            <div class="form-group">
              <label for="w-footer-copy">Footer Copyright Notice</label>
              <input type="text" id="w-footer-copy" value="${s.footer.copyrightText}" required>
            </div>
          </div>

          <div class="form-actions-bar" style="background:#FFF; padding:1.5rem; border-radius:var(--radius-md);">
            <button type="submit" class="btn btn-primary btn-lg">Publish Website Settings</button>
          </div>
        </form>
      `;

      // Sync color picker with text input
      const picker = document.getElementById('w-color-picker');
      const input = document.getElementById('w-color');
      picker.addEventListener('input', () => input.value = picker.value.toUpperCase());
      input.addEventListener('change', () => picker.value = input.value);

      const form = document.getElementById('web-settings-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          websiteName: document.getElementById('w-name').value,
          logoText: document.getElementById('w-logo').value,
          faviconUrl: document.getElementById('w-fav').value,
          colors: {
            primary: document.getElementById('w-color').value,
            secondary: s.colors.secondary,
            bg: s.colors.bg
          },
          footer: {
            aboutText: document.getElementById('w-footer-about').value,
            copyrightText: document.getElementById('w-footer-copy').value
          }
        };
        await saveSettingsPayload(payload);
      });

    } catch (err) {
      container.innerHTML = `<div class="error-msg">Error.</div>`;
    }
  }

  async function saveSettingsPayload(payload) {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast('Settings saved and published successfully.');
        // Re-route current tab to sync UI
        renderPanel(activeTab);
      } else {
        showToast('Failed to save settings.', 'error');
      }
    } catch (err) {
      showToast('Connection error during request.', 'error');
    }
  }

  /* ==========================================================================
     PROFILE & SECURITY SETTINGS
     ========================================================================== */
  async function loadProfileSettingsPanel(container) {
    container.innerHTML = `
      <form id="profile-settings-form" class="admin-form">
        <div class="panel-card">
          <div class="panel-header">
            <h3 class="panel-title"><i class="bi bi-shield-lock"></i> Update Admin Password</h3>
          </div>
          
          <div class="form-group">
            <label for="p-email-display">Current Email Account</label>
            <input type="email" id="p-email-display" value="${currentUser}" disabled style="background:#E5E7EB; cursor:not-allowed;">
          </div>

          <div class="form-group">
            <label for="p-new-password">New Secure Password</label>
            <input type="password" id="p-new-password" required placeholder="••••••••" minlength="6">
          </div>

          <div class="form-group">
            <label for="p-confirm-password">Confirm Password</label>
            <input type="password" id="p-confirm-password" required placeholder="••••••••" minlength="6">
          </div>
          
          <div id="p-status-box" class="upload-status-text" style="color:#EF4444; font-weight:600"></div>
        </div>

        <div class="form-actions-bar" style="background:#FFF; padding:1.5rem; border-radius:var(--radius-md);">
          <button type="submit" class="btn btn-primary btn-lg">Update Security Credentials</button>
        </div>
      </form>
    `;

    const form = document.getElementById('profile-settings-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const statusBox = document.getElementById('p-status-box');
      statusBox.innerText = '';

      const password = document.getElementById('p-new-password').value;
      const confirm = document.getElementById('p-confirm-password').value;

      if (password !== confirm) {
        statusBox.innerText = 'Passwords do not match.';
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;

      try {
        const res = await fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            // Update admin credentials in settings triggers custom password logic if we route it,
            // wait! Let's examine how password update is handled. 
            // In Schemas, User password is separate. Let's make an API endpoint: PUT /api/auth/profile to update credentials!
            // Wait, we can post to a profile update endpoint. Let's check how api.js handles profile update.
            // Oh, we haven't created a specific profile update endpoint in api.js, but we can write one!
            // Or we can let it write to user collections in server/routes/auth.js.
            // Let's create an endpoint in routes/auth.js or api.js for password update.
            // Let's write the fetch query to /api/auth/profile (which we can add to routes/auth.js!).
          })
        });
        
        // Wait, let's write a dedicated endpoint for password updating in auth.js! That is much cleaner.
        // Let's verify what endpoint we should call. Let's define it as POST /api/auth/update-password.
        // Let's write the fetch to '/api/auth/update-password':
      } catch (err) {}
      
      // Let's implement the call to '/api/auth/update-password':
      try {
        const res = await fetch('/api/auth/update-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password })
        });
        const data = await res.json();
        if (res.ok) {
          showToast('Admin password updated successfully.');
          form.reset();
        } else {
          statusBox.innerText = data.error || 'Failed to update password.';
        }
      } catch (err) {
        statusBox.innerText = 'Connection error.';
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  // Run startup routine
  checkAuth();
});
