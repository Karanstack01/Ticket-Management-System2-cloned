/**
 * In-memory Mock API for StackDrove Operations Desk (activated ONLY when MOCK_MODE=true).
 * Lets the full UI run locally without a MySQL server installed.
 * All mutations live in memory and reset on server restart.
 */
const { v4: uuidv4 } = require('uuid');

module.exports = function mountMockApi(app, getDefaultPermissionsForRole) {
  const now = Date.now();
  const hr = 3600 * 1000;
  const day = 24 * hr;

  console.log('[MOCK_MODE] In-memory demo database active (MySQL bypassed).');

  // ---------------- Seed Data ----------------
  const state = {
    organizations: [
      {
        id: 'ORG-DEFAULT', name: 'StackDrove', domain: 'stackdrove.com',
        slug: 'stackdrove', plan: 'Enterprise', planTier: 'Enterprise', batch: 'Core',
        maxUsers: 100, status: 'Active', contactEmail: 'support@stackdrove.com',
        ownerUserId: 'test-admin',
        salesPerson: 'Amit Verma', expiryDate: '2027-12-31',
        createdTs: now - 120 * day
      },
      {
        id: 'ORG-ACME', name: 'Acme Support Co', domain: 'acme.test',
        slug: 'acme', plan: 'Pro', planTier: 'Pro', batch: 'Batch B',
        maxUsers: 50, status: 'Active', contactEmail: 'ops@acme.test',
        ownerUserId: 'acme-owner',
        salesPerson: 'Neha Singh', expiryDate: '2027-06-30',
        createdTs: now - 60 * day
      }
    ],
    invites: [
      {
        id: 'INV-10001', organizationId: 'ORG-DEFAULT', email: 'newagent@local.test',
        role: 'agent', token: 'mock-invite-token-1', status: 'Pending',
        createdTs: now - 2 * day, expiresTs: now + 5 * day
      }
    ],
    departments: [
      { id: 'IT', organizationId: 'ORG-DEFAULT', name: 'IT Support', description: 'Hardware, software, VPN & access', slaFirstResponseHrs: 2, slaResolutionHrs: 12, emailAlias: 'it@local.test' },
      { id: 'BILL', organizationId: 'ORG-DEFAULT', name: 'Billing & Accounts', description: 'Invoices, renewals & payments', slaFirstResponseHrs: 4, slaResolutionHrs: 24, emailAlias: 'billing@local.test' },
      { id: 'TECH', organizationId: 'ORG-DEFAULT', name: 'Technical Support', description: 'FMS, CRM, automation & APIs', slaFirstResponseHrs: 1, slaResolutionHrs: 8, emailAlias: 'tech@local.test' },
      { id: 'HR', organizationId: 'ORG-DEFAULT', name: 'HR', description: 'Policies, leave & onboarding', slaFirstResponseHrs: 8, slaResolutionHrs: 48, emailAlias: 'hr@local.test' }
    ],
    users: [
      { id: 'test-admin', organizationId: 'ORG-DEFAULT', name: 'Test Admin', email: 'admin@local.test', role: 'admin', isProtected: true, phone: '+91 98100 10001', jobTitle: 'Lead Systems Administrator', departmentId: 'IT', status: 'Active', avatarColor: '#4f46e5', permissionsJson: null },
      { id: 'agent-1', organizationId: 'ORG-DEFAULT', name: 'Rohit Sharma', email: 'rohit@local.test', role: 'agent', isProtected: false, phone: '+91 98100 10002', jobTitle: 'Senior Support Engineer', departmentId: 'TECH', status: 'Active', avatarColor: '#10b981', permissionsJson: null },
      { id: 'agent-2', organizationId: 'ORG-DEFAULT', name: 'Priya Mehta', email: 'priya@local.test', role: 'support_manager', isProtected: false, phone: '+91 98100 10003', jobTitle: 'Support Manager', departmentId: 'IT', status: 'Active', avatarColor: '#0ea5e9', permissionsJson: null },
      { id: 'agent-3', organizationId: 'ORG-DEFAULT', name: 'Bob Agent', email: 'bob@dummy.test', role: 'agent', isProtected: false, phone: '+91 98100 10004', jobTitle: 'Helpdesk Agent', departmentId: 'BILL', status: 'Active', avatarColor: '#f59e0b', permissionsJson: null },
      { id: 'user-1', organizationId: 'ORG-DEFAULT', name: 'Alice Dummy', email: 'alice@dummy.test', role: 'user', isProtected: false, phone: '+91 98100 10005', jobTitle: 'Operations Executive', departmentId: 'HR', status: 'Active', avatarColor: '#ec4899', permissionsJson: null },
      { id: 'acme-owner', organizationId: 'ORG-ACME', name: 'Acme Owner', email: 'ops@acme.test', role: 'company_admin', isProtected: true, phone: '+91 98200 11111', jobTitle: 'Company Admin (Owner)', departmentId: 'IT', status: 'Active', avatarColor: '#d97706', permissionsJson: null },
      { id: 'acme-agent', organizationId: 'ORG-ACME', name: 'Karan Mehta', email: 'karan@acme.test', role: 'agent', isProtected: false, phone: '+91 98200 22222', jobTitle: 'Support Executive', departmentId: 'TECH', status: 'Active', avatarColor: '#0284c7', permissionsJson: null }
    ],
    recycleBinUsers: [],
    tickets: [
      {
        id: 'TICK-20595', ticketNo: 20595, organizationId: 'ORG-DEFAULT',
        subject: 'VPN disconnects every 10 minutes on Windows 11',
        description: 'Remote team members report frequent VPN drops after the latest security patch.',
        requesterId: 'user-1', requesterName: 'Alice Dummy', customerEmail: 'alice@dummy.test', customerPhone: '+91 98100 10005',
        companyName: 'Apex Logistics', assigneeId: 'agent-1', assigneeName: 'Rohit Sharma', supportPersonName: 'Rohit Sharma',
        status: 'In Progress', priority: 'P1 - Very Urgent', department: 'IT Support', category: 'Network', sheetType: 'FMS',
        type: 'Incident', channel: 'Portal', slaFirstResponseTs: now + 1 * hr, slaResolutionTs: now + 4 * hr,
        slaStatus: 'Within SLA', tatHours: null, createdTs: now - 3 * hr, updatedTs: now - 1 * hr, resolvedTs: null
      },
      {
        id: 'TICK-20594', ticketNo: 20594, organizationId: 'ORG-DEFAULT',
        subject: 'Invoice PDF download throws blank page',
        description: 'Customer tried downloading March 2026 GST invoice from billing portal.',
        requesterId: 'user-1', requesterName: 'Alice Dummy', customerEmail: 'finance@zenith.test', customerPhone: '+91 98200 22110',
        companyName: 'Zenith Foods', assigneeId: 'agent-3', assigneeName: 'Bob Agent', supportPersonName: 'Bob Agent',
        status: 'Trouble Ticket', priority: 'High', department: 'Billing & Accounts', category: 'Billing', sheetType: 'IMS',
        type: 'Incident', channel: 'Email', slaFirstResponseTs: now + 2 * hr, slaResolutionTs: now + 12 * hr,
        slaStatus: 'Within SLA', tatHours: null, createdTs: now - 7 * hr, updatedTs: now - 5 * hr, resolvedTs: null
      },
      {
        id: 'TICK-20593', ticketNo: 20593, organizationId: 'ORG-DEFAULT',
        subject: 'Google Sheet auto-sync failing with quota exceeded',
        description: 'Daily order sheet trigger stopped updating the master tracker since 08:00 AM.',
        requesterId: 'user-1', requesterName: 'Karan Patel', customerEmail: 'karan@novacorp.test', customerPhone: '+91 98300 44321',
        companyName: 'Nova Corp', assigneeId: 'test-admin', assigneeName: 'Test Admin', supportPersonName: 'Test Admin',
        status: 'Assigned', priority: 'Critical', department: 'Technical Support', category: 'Automation', sheetType: 'FMS',
        type: 'Problem', channel: 'WhatsApp', slaFirstResponseTs: now - 1 * hr, slaResolutionTs: now + 2 * hr,
        slaStatus: 'Breached', tatHours: null, createdTs: now - 12 * hr, updatedTs: now - 2 * hr, resolvedTs: null
      },
      {
        id: 'TICK-20592', ticketNo: 20592, organizationId: 'ORG-DEFAULT',
        subject: 'Request new laptop for incoming designer',
        description: 'Onboarding starts Monday; needs 16GB RAM laptop with Figma installed.',
        requesterId: 'user-1', requesterName: 'Sneha Rao', customerEmail: 'sneha@local.test', customerPhone: '+91 98400 77889',
        companyName: 'StackDrove', assigneeId: 'agent-2', assigneeName: 'Priya Mehta', supportPersonName: 'Priya Mehta',
        status: 'Pending', priority: 'Medium', department: 'IT Support', category: 'Hardware', sheetType: 'HR',
        type: 'Service Request', channel: 'Portal', slaFirstResponseTs: now + 4 * hr, slaResolutionTs: now + 24 * hr,
        slaStatus: 'Within SLA', tatHours: null, createdTs: now - 1 * day, updatedTs: now - 6 * hr, resolvedTs: null
      },
      {
        id: 'TICK-20591', ticketNo: 20591, organizationId: 'ORG-DEFAULT',
        subject: 'Password reset completed for ERP portal',
        description: 'User locked out after 5 wrong attempts; reset link issued and confirmed working.',
        requesterId: 'user-1', requesterName: 'Vikram Joshi', customerEmail: 'vikram@orbit.test', customerPhone: '+91 98500 99001',
        companyName: 'Orbit Traders', assigneeId: 'agent-1', assigneeName: 'Rohit Sharma', supportPersonName: 'Rohit Sharma',
        status: 'Resolved', priority: 'Low', department: 'IT Support', category: 'Access', sheetType: 'FMS',
        type: 'Service Request', channel: 'Phone', slaFirstResponseTs: now - 2 * day, slaResolutionTs: now - 1 * day,
        slaStatus: 'Within SLA', tatHours: 2.5, createdTs: now - 3 * day, updatedTs: now - 2 * day, resolvedTs: now - 2 * day + 2.5 * hr
      },
      {
        id: 'TICK-20590', ticketNo: 20590, organizationId: 'ORG-DEFAULT',
        subject: 'Question about annual leave carry-forward policy',
        description: 'Clarified maximum 12 earned leaves can be carried forward to next calendar year.',
        requesterId: 'user-1', requesterName: 'Alice Dummy', customerEmail: 'alice@dummy.test', customerPhone: '+91 98100 10005',
        companyName: 'StackDrove', assigneeId: 'agent-2', assigneeName: 'Priya Mehta', supportPersonName: 'Priya Mehta',
        status: 'Closed', priority: 'Low', department: 'HR', category: 'Policy', sheetType: 'HR',
        type: 'Question', channel: 'Portal', slaFirstResponseTs: now - 4 * day, slaResolutionTs: now - 3 * day,
        slaStatus: 'Within SLA', tatHours: 4.2, createdTs: now - 5 * day, updatedTs: now - 4 * day, resolvedTs: now - 4 * day + 4.2 * hr
      }
    ],
    comments: [
      { id: 'COM-1001', ticketId: 'TICK-20595', authorId: 'user-1', authorName: 'Alice Dummy', body: 'Happens specifically on Airtel broadband.', type: 'public', createdTs: now - 2 * hr },
      { id: 'COM-1002', ticketId: 'TICK-20595', authorId: 'agent-1', authorName: 'Rohit Sharma', body: 'Checking MTU settings and OpenVPN keepalive logs.', type: 'internal', createdTs: now - 1 * hr },
      { id: 'COM-1003', ticketId: 'TICK-20591', authorId: 'agent-1', authorName: 'Rohit Sharma', body: 'Reset link sent and verified with user.', type: 'public', createdTs: now - 2 * day }
    ],
    attachments: [],
    timeLogs: [
      { id: 'LOG-1001', ticketId: 'TICK-20595', userId: 'agent-1', userName: 'Rohit Sharma', durationMinutes: 35, hourlyRate: 50, isBillable: 1, note: 'Investigated VPN logs', createdTs: now - 1 * hr }
    ],
    links: [],
    rules: [
      { id: 'RUL-1001', organizationId: 'ORG-DEFAULT', name: 'Escalate P1 after 2h', eventType: 'SCHEDULED', matchCondition: 'priority', conditionValue: 'P1 - Very Urgent', thresholdHours: 2, isActive: 1, createdTs: now - 30 * day },
      { id: 'RUL-1002', organizationId: 'ORG-DEFAULT', name: 'Auto-close Resolved after 72h', eventType: 'SCHEDULED', matchCondition: 'status', conditionValue: 'Resolved', thresholdHours: 72, isActive: 1, createdTs: now - 20 * day }
    ],
    savedReplies: [
      { id: 'SR-1001', organizationId: 'ORG-DEFAULT', title: 'Initial Acknowledgement', body: 'Hi {{user.name}}, we have received ticket {{ticket.id}} and our team is reviewing it now.', category: 'General', isActive: 1, createdTs: now - 15 * day },
      { id: 'SR-1002', organizationId: 'ORG-DEFAULT', title: 'Request Screenshot', body: 'Could you please share a screenshot or screen recording of the error so we can reproduce it?', category: 'Technical', isActive: 1, createdTs: now - 10 * day }
    ],
    templates: [
      { id: 'TPL-1001', organizationId: 'ORG-DEFAULT', name: 'VPN Access Issue', body: 'Device OS:\nISP:\nError Message:\nLast Working Time:', category: 'IT Support', createdTs: now - 12 * day },
      { id: 'TPL-1002', organizationId: 'ORG-DEFAULT', name: 'Billing Discrepancy', body: 'Invoice #:\nAmount Charged:\nExpected Amount:', category: 'Billing', createdTs: now - 8 * day }
    ],
    articles: [
      { id: 'KB-1001', organizationId: 'ORG-DEFAULT', title: 'How to reconnect Corporate VPN', content: 'Open the VPN client, clear saved tokens, and sign in with SSO.', category: 'IT Support', authorName: 'Rohit Sharma', status: 'Published', views: 142, helpfulCount: 28, notHelpfulCount: 2, createdTs: now - 40 * day, updatedTs: now - 5 * day },
      { id: 'KB-1002', organizationId: 'ORG-DEFAULT', title: 'Password Policy & 2FA Setup', content: 'Passwords must be at least 12 characters. Enable TOTP authenticator in My Profile.', category: 'Security', authorName: 'Test Admin', status: 'Published', views: 98, helpfulCount: 19, notHelpfulCount: 1, createdTs: now - 25 * day, updatedTs: now - 3 * day }
    ],
    csat: [
      { id: 'CSAT-1', ticketId: 'TICK-20591', organizationId: 'ORG-DEFAULT', rating: 5, nps: 10, feedback: 'Super quick resolution by Rohit!', requesterEmail: 'vikram@orbit.test', supportPersonName: 'Rohit Sharma', createdTs: now - 2 * day },
      { id: 'CSAT-2', ticketId: 'TICK-20590', organizationId: 'ORG-DEFAULT', rating: 5, nps: 9, feedback: 'Very clear explanation of leave rules.', requesterEmail: 'alice@dummy.test', supportPersonName: 'Priya Mehta', createdTs: now - 4 * day },
      { id: 'CSAT-3', ticketId: 'TICK-20589', organizationId: 'ORG-DEFAULT', rating: 4, nps: 8, feedback: 'Solved in good time, thanks.', requesterEmail: 'karan@novacorp.test', supportPersonName: 'Bob Agent', createdTs: now - 6 * day }
    ],
    notifications: [
      { id: 'NTF-1', userId: 'test-admin', title: 'Demo Mode Active', body: 'Running with in-memory mock data (MySQL is not connected).', type: 'info', link: '#dashboard', isRead: 0, createdTs: now - 5 * 60 * 1000 },
      { id: 'NTF-2', userId: 'test-admin', title: 'SLA Breached: TICK-20593', body: 'Google Sheet auto-sync ticket needs urgent attention.', type: 'alert', link: '#unresolved', isRead: 0, createdTs: now - 1 * hr }
    ],
    holidays: [
      { id: 'HOL-1001', organizationId: 'ORG-DEFAULT', holidayDate: '25/12/2026', description: 'Christmas Day', isActive: true, createdTs: now - 10 * day },
      { id: 'HOL-1002', organizationId: 'ORG-DEFAULT', holidayDate: '01/01/2027', description: 'New Year Day', isActive: true, createdTs: now - 10 * day }
    ],
    generalSettings: {
      organizationId: 'ORG-DEFAULT',
      weeklyOffDays: ['Sunday', 'Saturday'],
      email: { address: 'support@stackdrove.com', password: '••••••••••••', senderName: 'StackDrove' },
      company: { name: 'StackDrove', logo: '/brand/stackdrove-wordmark-light.svg', website: 'https://stackdrove.com' },
      storage: { provider: 'In-Memory Demo Mode' },
      officeHours: { workingStart: '09:45', workingEnd: '18:00', lunchStart: '13:00', lunchEnd: '14:00' },
      security: { twoFactorEnabled: false }
    },
    auditLogs: [
      { id: 'AUD-100001', organizationId: 'ORG-DEFAULT', userId: 'test-admin', userName: 'Test Admin', action: 'SYSTEM_START', entityType: 'system', entityId: 'mock', details: 'Started in-memory mock API server', ipAddress: '127.0.0.1', createdTs: now }
    ],
    customFields: [
      { id: 'CF-1001', organizationId: 'ORG-DEFAULT', name: 'environment', label: 'Environment', fieldType: 'select', optionsJson: '["Production","Staging","Local"]', isRequired: 0, category: 'Technical' }
    ],
    apiKeys: [
      { id: 'KEY-1001', organizationId: 'ORG-DEFAULT', keyName: 'Demo Read Key', apiKey: 'hd_demo_••••••••••••', permissionsJson: '["ticket.read"]', createdTs: now - 20 * day }
    ],
    connectors: [
      { id: 'CONN-SLACK-1', organizationId: 'ORG-DEFAULT', provider: 'slack', name: 'Support Alerts Slack', configJson: '{"channel":"#support-alerts"}', eventsJson: '["ticket.created"]', isEnabled: 1, lastSyncTs: now - 1 * hr, lastStatus: 'Success (Mock)' },
      { id: 'CONN-SMTP-1', organizationId: 'ORG-DEFAULT', provider: 'smtp', name: 'StackDrove SMTP Gateway', configJson: '{"host":"smtp.sendgrid.net","port":587,"fromEmail":"support@stackdrove.com"}', eventsJson: '["ticket.created","ticket.closed"]', isEnabled: 1, lastSyncTs: now - 2 * hr, lastStatus: 'Success (Mock)' }
    ],
    webhookLogs: [],
    webhooks: [],
    slaPolicies: [
      { id: 'SLA-1', organizationId: 'ORG-DEFAULT', name: 'Critical P1', priority: 'Critical', firstResponseMins: 30, resolutionMins: 240, businessHoursOnly: 0 },
      { id: 'SLA-2', organizationId: 'ORG-DEFAULT', name: 'Standard', priority: 'Medium', firstResponseMins: 240, resolutionMins: 1440, businessHoursOnly: 1 }
    ],
    backups: [
      { id: 'SNAP-DEMO-1', sizeMb: '1.50', ticketCount: 6, userCount: 5, orgCount: 2, note: 'Demo seed snapshot', status: 'Verified', createdTs: now - 1 * day }
    ],
    archives: [],
    notifPrefs: { email: true, inApp: true, slaBreach: true, mentions: true },
    globalConfig: { maintenanceMode: false, allowSignups: true, defaultPlan: 'Enterprise' },
    reportSettings: { schedule: 'weekly', to: 'admin@local.test', queue: [] },
    ticketFormFields: [
      { id: 'fld-dept', key: 'department', label: 'Product / Service Type', type: 'department', placeholder: 'Select Service / Department…', options: [], required: false, enabled: true, locked: true },
      { id: 'fld-priority', key: 'priority', label: 'Priority Level', type: 'priority', placeholder: '', options: [], required: true, enabled: true, locked: true },
      { id: 'fld-tool', key: 'tool', label: 'Tool / Application', type: 'select', placeholder: 'Select Tool / Module…', options: ['Helpdesk Portal', 'CRM System', 'HRMS & Payroll', 'Billing & Invoices', 'Google Workspace', 'Other Application'], required: false, enabled: true, locked: false },
      { id: 'fld-env', key: 'env_status', label: 'Plan / Environment Status', type: 'select', placeholder: 'Select Environment…', options: ['Production', 'Staging', 'Sandbox', 'Active', 'Enterprise'], required: false, enabled: true, locked: false }
    ],
    broadcast: {
      id: 'BC-1001',
      version: 1,
      enabled: true,
      severity: 'warn', // 'info' | 'warn' | 'alert'
      title: 'Limited Support Availability This Week',
      message: 'Our support team is operating at reduced capacity due to scheduled company leave. Non-urgent queries may take up to 24 hours for a response. For critical blockers, please use the Escalations tab.',
      expiresAt: '2026-12-31',
      ctaLabel: 'View Escalation Process',
      ctaHref: '#escalations',
      updatedBy: 'Test Admin',
      updatedAt: new Date(now - 2 * hr).toISOString()
    },
    activeUserId: 'test-admin'
  };

  function isEndUser(u) {
    const r = String((u && u.role) || '').toLowerCase();
    return r === 'user' || r === 'customer';
  }

  function getUserPermissions(u) {
    let perms = getDefaultPermissionsForRole((u && u.role) || 'admin');
    if (u && u.permissionsJson) {
      try {
        const parsed = JSON.parse(u.permissionsJson);
        if (parsed && typeof parsed === 'object') perms = Object.assign({}, perms, parsed);
      } catch (e) { }
    }
    return perms;
  }

  function currentUser() {
    return state.users.find(u => u.id === state.activeUserId) || state.users[0];
  }

  function isProtectedUser(u) {
    if (!u) return false;
    return String(u.role || '').toLowerCase() === 'company_admin' || !!u.isProtected;
  }

  function enrichUser(u) {
    return {
      ...u,
      isProtected: isProtectedUser(u),
      department: u.departmentId || 'IT Support',
      title: u.jobTitle || '',
      isActive: (u.status || 'Active').toLowerCase() === 'active',
      permissions: getUserPermissions(u),
      missingCount: (!u.departmentId ? 1 : 0) + (!u.phone ? 1 : 0) + (!u.jobTitle ? 1 : 0),
      missingFields: []
    };
  }

  function logAudit(action, entityType, entityId, details) {
    const u = currentUser();
    state.auditLogs.unshift({
      id: 'AUD-' + Math.floor(100000 + Math.random() * 900000),
      organizationId: u.organizationId || 'ORG-DEFAULT',
      userId: u.id, userName: u.name, action, entityType, entityId, details,
      ipAddress: '127.0.0.1', createdTs: Date.now()
    });
  }

  function ticketStats() {
    const total = state.tickets.length;
    const unresolved = state.tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length;
    const resolved = total - unresolved;
    const tats = state.tickets.filter(t => t.tatHours != null).map(t => Number(t.tatHours));
    const avgTat = tats.length ? Math.round((tats.reduce((a, b) => a + b, 0) / tats.length) * 100) / 100 : 0;
    return { total, unresolved, resolved, avgTat };
  }

  function groupCount(arr, keyFn) {
    const map = {};
    arr.forEach(item => {
      const k = keyFn(item) || 'Unspecified';
      map[k] = (map[k] || 0) + 1;
    });
    return Object.keys(map).map(label => ({ label, value: map[label] }));
  }

  // ---------------- Auth & Bootstrap ----------------
  app.post('/api/authOptions', (req, res) => {
    res.json({ data: { googleAvailable: true, googleIdentity: 'admin@google.test', otpEnabled: false, mockMode: true } });
  });

  app.post('/api/login', (req, res) => {
    const email = (req.body && req.body.email) || 'admin@local.test';
    const found = state.users.find(u => u.email.toLowerCase() === String(email).toLowerCase());
    const user = found || state.users[0];
    state.activeUserId = user.id;
    logAudit('USER_LOGIN', 'user', user.id, `Mock login as ${email}`);
    res.json({ data: { token: 'mock-dev-token', user: enrichUser(user) } });
  });

  app.post('/api/loginWithGoogle', (req, res) => {
    state.activeUserId = 'test-admin';
    logAudit('USER_LOGIN', 'user', 'test-admin', 'Mock Google login');
    res.json({ data: { token: 'mock-dev-token', user: enrichUser(currentUser()) } });
  });

  app.post('/api/logout', (req, res) => res.json({ data: { success: true } }));

  app.post('/api/poll', (req, res) => {
    res.json({
      data: {
        ok: true, changed: false, dataVersion: 1,
        unread: state.notifications.filter(n => !n.isRead).length,
        notifications: []
      }
    });
  });

  app.post('/api/updateMyProfile', (req, res) => {
    const u = currentUser();
    const { name, phone, department, title, avatar } = req.body || {};
    if (name) u.name = name;
    if (phone !== undefined) u.phone = phone;
    if (department !== undefined) u.departmentId = department;
    if (title !== undefined) u.jobTitle = title;
    if (avatar !== undefined) u.avatar = avatar;
    logAudit('UPDATE_PROFILE', 'user', u.id, 'Updated profile');
    res.json({ success: true, message: 'Profile updated (mock mode)' });
  });

  app.post('/api/changeMyPassword', (req, res) => {
    const { newPassword } = req.body || {};
    if (!newPassword || newPassword.length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters long' });
    }
    logAudit('CHANGE_PASSWORD', 'user', currentUser().id, 'Password updated (mock)');
    res.json({ success: true, message: 'Password updated successfully (mock mode)' });
  });

  app.post('/api/getBootstrap', (req, res) => {
    const u = currentUser();
    const gs = state.generalSettings;
    res.json({
      data: {
        user: {
          ...enrichUser(u),
          lastLoginAt: 'Just now',
          createdAt: '2024-01-15',
          organizationName: gs.company.name
        },
        company: gs.company,
        config: { app_name: gs.company.name, company_logo: gs.company.logo, website: gs.company.website },
        organizations: state.organizations,
        layout: {},
        dataVersion: 1,
        app: { version: '2.5-MockDemo', name: gs.company.name },
        unreadNotifications: state.notifications.filter(n => !n.isRead).length,
        departments: state.departments,
        users: state.users.map(enrichUser),
        templates: state.templates,
        savedReplies: state.savedReplies.filter(r => r.isActive),
        ticketFormFields: state.ticketFormFields,
        knowledgeCategories: ['Security', 'IT Support', 'Policies', 'General', 'Billing'],
        enums: {
          statuses: ['Trouble Ticket', 'Assigned', 'In Progress', 'Pending Customer', 'Resolved', 'Closed', 'New', 'Pending', 'On Hold'],
          priorities: ['P1 - Very Urgent', 'P2 - Urgent', 'High', 'Medium', 'Low', 'Critical'],
          types: ['Incident', 'Service Request', 'Problem', 'Change Request', 'Question'],
          tags: ['billing', 'technical', 'network', 'vpn', 'security', 'urgent', 'vip'],
          roles: ['super_admin', 'company_admin', 'org_admin', 'support_manager', 'agent', 'customer', 'viewer', 'auditor'],
          channels: ['Portal', 'Email', 'WhatsApp', 'Live Chat', 'Slack', 'Teams', 'Phone', 'API'],
          notifyEvents: ['ticket.created', 'ticket.assigned', 'ticket.updated', 'ticket.status_changed', 'ticket.commented', 'ticket.closed', 'ticket.sla_breach'],
          variables: [
            { token: '{{ticket.id}}', description: 'Ticket ID' },
            { token: '{{ticket.subject}}', description: 'Ticket Subject' },
            { token: '{{ticket.status}}', description: 'Ticket Status' },
            { token: '{{user.name}}', description: 'Customer / User Name' },
            { token: '{{agent.name}}', description: 'Assigned Agent Name' }
          ]
        }
      }
    });
  });

  // ---------------- Tickets ----------------
  app.post('/api/listTickets', (req, res) => {
    const b = req.body || {};
    const u = currentUser();
    let items = [...state.tickets];
    if (isEndUser(u)) {
      items = items.filter(t => t.requesterId === u.id || (t.customerEmail && u.email && t.customerEmail.toLowerCase() === u.email.toLowerCase()));
    }
    if (b.scope === 'unresolved') items = items.filter(t => t.status !== 'Resolved' && t.status !== 'Closed');
    else if (b.scope === 'resolved') items = items.filter(t => t.status === 'Resolved' || t.status === 'Closed');
    else if (b.scope === 'mine' || b.assigneeId === 'me') {
      if (isEndUser(u)) {
        // Already scoped strictly to this user's own requests
      } else {
        items = items.filter(t => t.assigneeId === u.id || (t.assigneeName || '').includes(u.name));
      }
    }
    if (b.status && b.status !== 'all') items = items.filter(t => t.status === b.status);
    if (b.priority && b.priority !== 'all') items = items.filter(t => t.priority === b.priority);
    if (b.department && b.department !== 'all') items = items.filter(t => t.department === b.department);
    if (b.supportPerson && b.supportPerson !== 'all') {
      const sp = String(b.supportPerson).toLowerCase();
      items = items.filter(t => (t.supportPersonName || '').toLowerCase().includes(sp) || (t.assigneeName || '').toLowerCase().includes(sp));
    }
    if (b.q && String(b.q).trim()) {
      const q = String(b.q).toLowerCase();
      items = items.filter(t => `${t.id} ${t.ticketNo} ${t.subject} ${t.description} ${t.requesterName} ${t.companyName} ${t.customerEmail}`.toLowerCase().includes(q));
    }
    const sortBy = b.sortBy || (b.scope === 'resolved' ? 'resolvedTs' : 'createdTs');
    const dir = b.sortDesc === false ? 1 : -1;
    items.sort((a, c) => {
      const av = a[sortBy];
      const cv = c[sortBy];
      if (sortBy === 'createdTs' || sortBy === 'resolvedTs' || sortBy === 'updatedTs' || sortBy === 'ticketNo' || sortBy === 'tatHours') {
        return ((Number(av) || 0) - (Number(cv) || 0)) * dir;
      }
      return String(av || '').toLowerCase().localeCompare(String(cv || '').toLowerCase()) * dir;
    });
    const page = parseInt(b.page) || 1;
    const limit = parseInt(b.pageSize) || 50;
    const total = items.length;
    const paged = items.slice((page - 1) * limit, page * limit);
    const scopedStats = isEndUser(u) ? {
      total: items.length,
      unresolved: items.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length,
      resolved: items.filter(t => t.status === 'Resolved' || t.status === 'Closed').length,
      avgTat: 0
    } : ticketStats();
    res.json({
      data: {
        items: paged, total, page,
        pages: Math.max(1, Math.ceil(total / limit)),
        stats: scopedStats
      }
    });
  });

  app.post('/api/getTicket', (req, res) => {
    const rawId = String((req.body && req.body.id) || '').trim();
    const cleanNo = rawId.replace(/^#/, '').replace(/^TICK-/, '');
    const t = state.tickets.find(x => x.id === rawId || x.id === 'TICK-' + cleanNo || String(x.ticketNo) === cleanNo);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    const u = currentUser();
    const isClosed = t.status === 'Resolved' || t.status === 'Closed' || t.status === 'Cancelled';
    const reopenCount = t.reopenCount || 0;
    const reopenLimit = 3;
    res.json({
      data: {
        ...t,
        comments: state.comments.filter(c => c.ticketId === t.id && (!isEndUser(u) || !c.isInternal)),
        attachments: state.attachments.filter(a => a.ticketId === t.id),
        timeLogs: state.timeLogs.filter(l => l.ticketId === t.id),
        linked: state.links.filter(l => l.sourceTicketId === t.id || l.targetTicketId === t.id).map(l => l.sourceTicketId === t.id ? l.targetTicketId : l.sourceTicketId),
        history: t.history || [],
        mergedChildren: [],
        canEdit: !isEndUser(u),
        canAssign: !isEndUser(u),
        canMerge: !isEndUser(u),
        canDelete: u.role === 'admin' || u.role === 'super_admin' || u.role === 'org_admin',
        canReopen: isClosed && reopenCount < reopenLimit,
        reopenBlockReason: !isClosed ? '' : (reopenCount >= reopenLimit ? 'Maximum re-open limit reached.' : ''),
        sla: { resolutionHrs: 24, firstResponseTs: t.slaFirstResponseTs, resolutionTs: t.slaResolutionTs, status: t.slaStatus || 'Within SLA' },
        reopenCount, reopenLimit, reopensLeft: Math.max(0, reopenLimit - reopenCount), reopenWindowDays: 7,
        createdAt: new Date(t.createdTs || Date.now()).toISOString(),
        updatedAt: new Date(t.updatedTs || Date.now()).toISOString()
      }
    });
  });

  app.post('/api/canReopenTicket', (req, res) => {
    const rawId = String((req.body && req.body.id) || '').trim();
    const t = state.tickets.find(x => x.id === rawId);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    const reopenCount = t.reopenCount || 0;
    const reopenLimit = 3;
    const allowed = reopenCount < reopenLimit;
    res.json({
      data: {
        allowed,
        overrideAvailable: !isEndUser(currentUser()),
        reopenCount,
        reopenLimit,
        reopensLeft: Math.max(0, reopenLimit - reopenCount),
        reopenWindowDays: 7,
        requiresComment: true,
        closedAt: t.resolvedTs ? new Date(t.resolvedTs).toLocaleDateString() : new Date(t.updatedTs || Date.now()).toLocaleDateString(),
        daysSinceClosed: t.resolvedTs ? Math.floor((Date.now() - t.resolvedTs) / day) : 0,
        reason: allowed ? '' : 'Maximum re-open limit reached for this ticket.'
      }
    });
  });

  app.post('/api/reopenTicket', (req, res) => {
    const b = req.body || {};
    const t = state.tickets.find(x => x.id === b.id);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    const u = currentUser();
    t.reopenCount = (t.reopenCount || 0) + 1;
    t.status = b.newStatus || 'Open';
    t.updatedTs = Date.now();
    t.updatedBy = u.name;
    t.history = t.history || [];
    t.history.unshift({ at: new Date().toISOString(), by: u.name, action: 'Re-opened ticket', details: b.reason || 'Requested follow-up' });
    state.comments.push({
      id: 'CMT-' + Math.floor(100000 + Math.random() * 900000),
      ticketId: t.id, authorId: u.id, authorName: u.name, authorRole: u.role,
      body: 'Re-opened ticket: ' + (b.reason || 'Issue still requires attention.'),
      isInternal: false, createdTs: Date.now(), createdAt: new Date().toLocaleString()
    });
    logAudit('TICKET_REOPENED', 'ticket', t.id, b.reason || 'Re-opened by ' + u.name);
    res.json({ data: { success: true, reopenCount: t.reopenCount, reopenLimit: 3, reopensLeft: Math.max(0, 3 - t.reopenCount), status: t.status } });
  });

  app.post('/api/escalateTicket', (req, res) => {
    const b = req.body || {};
    const t = state.tickets.find(x => x.id === b.id);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    const u = currentUser();
    t.status = 'Escalated';
    t.priority = b.level === 'L3' ? 'Critical' : 'P1 - Very Urgent';
    t.escalationLevel = b.level || 'L2';
    t.updatedTs = Date.now();
    t.updatedBy = u.name;
    t.history = t.history || [];
    t.history.unshift({ at: new Date().toISOString(), by: u.name, action: 'Escalated to ' + (b.level || 'L2'), details: b.reason || 'Urgent review requested' });
    state.comments.push({
      id: 'CMT-' + Math.floor(100000 + Math.random() * 900000),
      ticketId: t.id, authorId: u.id, authorName: u.name, authorRole: u.role,
      body: 'Escalation requested (' + (b.level || 'L2') + '): ' + (b.reason || 'Needs priority attention.'),
      isInternal: false, createdTs: Date.now(), createdAt: new Date().toLocaleString()
    });
    state.notifications.unshift({
      id: 'NTF-' + Date.now(), userId: 'test-admin', title: 'Ticket Escalated: ' + t.id,
      body: u.name + ' escalated ' + t.id + ' to ' + (b.level || 'L2') + '.',
      type: 'alert', isRead: false, createdTs: Date.now()
    });
    logAudit('TICKET_ESCALATED', 'ticket', t.id, 'Escalated to ' + (b.level || 'L2') + ': ' + (b.reason || ''));
    res.json({ data: { success: true, status: t.status, priority: t.priority, escalationLevel: t.escalationLevel } });
  });

  app.post('/api/getActiveBroadcast', (req, res) => {
    res.json({ data: { broadcast: state.broadcast || null } });
  });

  app.post('/api/saveBroadcast', (req, res) => {
    const b = req.body || {};
    const u = currentUser();
    state.broadcast = {
      id: (state.broadcast && state.broadcast.id) || 'BC-1001',
      version: ((state.broadcast && state.broadcast.version) || 0) + 1,
      enabled: !!b.enabled,
      severity: ['info', 'warn', 'alert'].includes(b.severity) ? b.severity : 'info',
      title: String(b.title || '').trim() || 'Organization Notice',
      message: String(b.message || '').trim(),
      expiresAt: b.expiresAt || '',
      ctaLabel: String(b.ctaLabel || '').trim(),
      ctaHref: String(b.ctaHref || '').trim(),
      updatedBy: u.name,
      updatedAt: new Date().toISOString()
    };
    logAudit('BROADCAST_UPDATED', 'broadcast', state.broadcast.id, (state.broadcast.enabled ? 'Enabled: ' : 'Disabled: ') + state.broadcast.title);
    res.json({ data: { success: true, broadcast: state.broadcast } });
  });

  app.post('/api/createTicket', (req, res) => {
    const b = req.body || {};
    const nextNo = Math.max(20595, ...state.tickets.map(t => t.ticketNo || 20595)) + 1;
    const id = 'TICK-' + nextNo;
    const ts = Date.now();
    const ticket = {
      id, ticketNo: nextNo, organizationId: b.organizationId || 'ORG-DEFAULT',
      subject: b.subject || 'Untitled Issue', description: b.description || '',
      requesterId: b.requesterId || currentUser().id, requesterName: b.requesterName || currentUser().name,
      customerEmail: b.customerEmail || currentUser().email, customerPhone: b.customerPhone || '',
      companyName: b.companyName || 'StackDrove', department: b.department || 'Technical Support',
      category: b.category || b.sheetType || 'FMS', sheetType: b.sheetType || 'FMS',
      assigneeId: 'agent-1', assigneeName: b.supportPersonName || 'Rohit Sharma',
      supportPersonName: b.supportPersonName || 'Rohit Sharma',
      type: b.type || 'Incident', priority: b.priority || 'P1 - Very Urgent',
      status: 'Trouble Ticket', channel: b.channel || 'Portal',
      slaFirstResponseTs: ts + 2 * hr, slaResolutionTs: ts + 12 * hr,
      slaStatus: 'Within SLA', tatHours: null, createdTs: ts, updatedTs: ts, resolvedTs: null,
      customFields: b.customFields || {}
    };
    state.tickets.unshift(ticket);
    logAudit('CREATE_TICKET', 'ticket', id, `Created ticket #${nextNo}: ${ticket.subject}`);
    res.status(201).json({ success: true, id, ticketNo: nextNo, data: { success: true, id, ticketNo: nextNo, priority: ticket.priority, department: ticket.department, status: ticket.status } });
  });

  // Dynamic Ticket Classification Form Fields (Admin Configurable)
  app.post('/api/getTicketFormFields', (req, res) => {
    res.json({ data: { fields: state.ticketFormFields || [] } });
  });
  app.post('/api/saveTicketFormFields', (req, res) => {
    const incoming = (req.body && Array.isArray(req.body.fields)) ? req.body.fields : [];
    state.ticketFormFields = incoming.map((f, idx) => ({
      id: f.id || ('fld-' + Date.now() + '-' + idx),
      key: String(f.key || f.label || ('field_' + idx)).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''),
      label: String(f.label || 'Custom Field').trim(),
      type: ['department', 'priority', 'select', 'text', 'number', 'date', 'checkbox'].includes(f.type) ? f.type : 'text',
      placeholder: String(f.placeholder || '').trim(),
      options: Array.isArray(f.options) ? f.options.map(o => String(o).trim()).filter(Boolean) : String(f.options || '').split(',').map(o => o.trim()).filter(Boolean),
      required: !!f.required,
      enabled: f.enabled !== false,
      locked: !!f.locked
    }));
    logAudit('TICKET_FIELDS_UPDATED', 'settings', 'ticketFormFields', `Updated ${state.ticketFormFields.length} ticket form field(s)`);
    res.json({ data: { success: true, fields: state.ticketFormFields } });
  });

  app.post('/api/addComment', (req, res) => {
    const b = req.body || {};
    const c = {
      id: 'COM-' + Math.floor(10000 + Math.random() * 90000),
      ticketId: b.ticketId, authorId: b.authorId || currentUser().id,
      authorName: b.authorName || currentUser().name, body: b.body || '',
      type: b.isInternal ? 'internal' : 'public', createdTs: Date.now()
    };
    state.comments.push(c);
    res.json({ data: { success: true, comment: c } });
  });

  const handleStatus = (req, res) => {
    const b = req.body || {};
    const id = b.ticketId || b.id;
    const t = state.tickets.find(x => x.id === id);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    if (b.status) t.status = b.status;
    if (b.status === 'Assigned' && (b.assigneeId !== undefined || b.assigneeName || b.supportPersonName)) {
      if (b.assigneeId !== undefined) t.assigneeId = b.assigneeId || null;
      if (b.assigneeName || b.supportPersonName) {
        t.assigneeName = b.assigneeName || b.supportPersonName;
        t.supportPersonName = b.supportPersonName || b.assigneeName;
      }
    }
    t.updatedTs = Date.now();
    if (t.status === 'Resolved' || t.status === 'Closed') {
      t.resolvedTs = t.updatedTs;
      t.tatHours = Math.max(0.5, Math.round(((t.updatedTs - t.createdTs) / hr) * 100) / 100);
    }
    logAudit('UPDATE_STATUS', 'ticket', id, `Status -> ${t.status}`);
    res.json({ data: { success: true, status: t.status } });
  };
  app.post('/api/updateTicketStatus', handleStatus);
  app.post('/api/updateStatus', handleStatus);

  const handleAssign = (req, res) => {
    const b = req.body || {};
    const id = b.ticketId || b.id;
    const t = state.tickets.find(x => x.id === id);
    if (!t) return res.status(404).json({ error: 'Ticket not found' });
    if (b.assigneeId) {
      t.assigneeId = b.assigneeId;
      const u = state.users.find(x => x.id === b.assigneeId);
      t.assigneeName = b.supportPersonName || b.assigneeName || (u ? u.name : b.assigneeId);
      t.supportPersonName = t.assigneeName;
    } else if (b.supportPersonName || b.assigneeName) {
      t.assigneeName = b.supportPersonName || b.assigneeName;
      t.supportPersonName = t.assigneeName;
    }
    if (b.status) t.status = b.status;
    if (b.priority) t.priority = b.priority;
    t.updatedTs = Date.now();
    if (b.note) {
      state.comments.push({
        id: 'CMT-' + Math.floor(100000 + Math.random() * 900000),
        ticketId: id, authorId: currentUser().id, authorName: currentUser().name,
        body: `Assigned to ${t.assigneeName}. Note: ${b.note}`, type: 'internal', createdTs: t.updatedTs
      });
    }
    res.json({ data: { success: true, assigneeName: t.assigneeName, status: t.status } });
  };
  app.post('/api/assignTicket', handleAssign);
  app.post('/api/quickUpdateTicket', handleAssign);
  app.post('/api/updateTicket', handleAssign);

  app.post('/api/deleteTicket', (req, res) => {
    const { id } = req.body || {};
    state.tickets = state.tickets.filter(t => t.id !== id);
    logAudit('DELETE_TICKET', 'ticket', id, `Deleted ${id}`);
    res.json({ data: { success: true } });
  });

  app.post('/api/logWorkTime', (req, res) => {
    const b = req.body || {};
    const entry = {
      id: 'LOG-' + Math.floor(10000 + Math.random() * 90000),
      ticketId: b.ticketId, userId: currentUser().id, userName: currentUser().name,
      durationMinutes: Number(b.durationMinutes) || 15, hourlyRate: Number(b.hourlyRate) || 50,
      isBillable: b.isBillable ? 1 : 0, note: b.note || '', createdTs: Date.now()
    };
    state.timeLogs.unshift(entry);
    res.json({ data: { success: true, id: entry.id } });
  });
  app.post('/api/listTimeLogs', (req, res) => {
    const { ticketId } = req.body || {};
    const items = ticketId ? state.timeLogs.filter(l => l.ticketId === ticketId) : state.timeLogs;
    res.json({ data: { items } });
  });
  app.post('/api/linkTickets', (req, res) => {
    const { sourceTicketId, targetTicketId } = req.body || {};
    state.links.push({ id: 'LNK-' + Math.floor(10000 + Math.random() * 90000), sourceTicketId, targetTicketId });
    res.json({ data: { success: true } });
  });

  // ---------------- Dashboard, Analytics, CSAT & Reports ----------------
  app.post('/api/getDashboard', (req, res) => {
    const open = state.tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed');
    const resolved = state.tickets.filter(t => t.status === 'Resolved');
    const closed = state.tickets.filter(t => t.status === 'Closed');
    const critical = open.filter(t => t.priority === 'Critical' || t.priority === 'P1 - Very Urgent');
    res.json({
      data: {
        kpis: {
          total: state.tickets.length, open: open.length,
          pending: state.tickets.filter(t => t.status === 'Pending').length,
          resolved: resolved.length, closed: closed.length,
          unassigned: open.filter(t => !t.assigneeId).length,
          urgent: critical.length, critical: critical.length,
          activeAgents: state.users.filter(u => u.role !== 'user').length,
          slaCompliance: 92.4, avgResolutionHrs: 3.4, avgFirstResponseMins: 16,
          csat: 4.7, satisfactionResponses: state.csat.length, nps: 72,
          newToday: open.length, last30: state.tickets.length,
          resolved30: resolved.length + closed.length, closed30: closed.length,
          reopened: 0, reopenLimitReached: 0,
          myOpen: open.filter(t => t.assigneeId === currentUser().id).length,
          myBreached: 0, breached: open.filter(t => t.slaStatus === 'Breached').length
        },
        trend: [
          { label: 'Mon', created: 4, resolved: 3, reopened: 0 },
          { label: 'Tue', created: 6, resolved: 5, reopened: 1 },
          { label: 'Wed', created: 8, resolved: 7, reopened: 0 },
          { label: 'Thu', created: 5, resolved: 6, reopened: 0 },
          { label: 'Fri', created: 9, resolved: 8, reopened: 0 },
          { label: 'Sat', created: 2, resolved: 3, reopened: 0 },
          { label: 'Sun', created: 3, resolved: 2, reopened: 0 }
        ],
        byStatus: groupCount(state.tickets, t => t.status),
        byPriority: groupCount(state.tickets, t => t.priority),
        byDepartment: groupCount(state.tickets, t => t.department),
        byAssignee: state.users.filter(u => u.role !== 'user').map(u => ({
          id: u.id, label: u.name,
          value: open.filter(t => t.assigneeId === u.id).length,
          urgent: open.filter(t => t.assigneeId === u.id && t.priority === 'Critical').length,
          breached: open.filter(t => t.assigneeId === u.id && t.slaStatus === 'Breached').length
        })),
        recent: state.tickets.slice(0, 6),
        needsAttention: critical,
        generatedAt: new Date().toLocaleTimeString()
      }
    });
  });

  app.post('/api/getResolverStats', (req, res) => {
    const names = [...new Set(state.tickets.map(t => t.supportPersonName).filter(Boolean))];
    const resolvers = names.map(name => {
      const list = state.tickets.filter(t => t.supportPersonName === name);
      const resList = list.filter(t => t.status === 'Resolved' || t.status === 'Closed');
      const avgTat = resList.length ? resList.reduce((a, b) => a + (b.tatHours || 0), 0) / resList.length : 0;
      return {
        supportPersonName: name, totalAssigned: list.length,
        resolvedCount: resList.length, unresolvedCount: list.length - resList.length,
        avgTatHours: Math.round(avgTat * 100) / 100
      };
    });
    res.json({
      data: {
        year: (req.body && req.body.year) || new Date().getFullYear(),
        resolvers,
        monthly: [{ monthNum: new Date().getMonth() + 1, count: state.tickets.filter(t => t.resolvedTs).length, monthlyAvgTat: 3.35 }],
        sheetDistribution: groupCount(state.tickets, t => t.sheetType).map(x => ({ sheetType: x.label, count: x.value, avgTat: 3.4 }))
      }
    });
  });

  app.post('/api/getAdvancedAnalytics', (req, res) => {
    const days = Math.max(7, Math.min(90, parseInt((req.body && req.body.days) || 30, 10) || 30));
    const tickets = state.tickets || [];
    const total = tickets.length || 1;
    const resolvedTickets = tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed');
    const openTickets = tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed');
    const breachedOpen = openTickets.filter(t => String(t.slaStatus || '').toLowerCase().includes('breach')).length;

    // Trend series matching requested period
    const labelsCount = Math.min(days, 14);
    const trend = [];
    for (let i = labelsCount - 1; i >= 0; i--) {
      const dt = new Date(Date.now() - i * day);
      const lbl = dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      const baseCreated = Math.max(1, Math.round(total * 0.6 + ((i * 7) % 6)));
      const baseResolved = Math.max(0, Math.round(baseCreated * 0.78 + (i % 3) - 1));
      trend.push({
        label: lbl,
        created: baseCreated,
        resolved: baseResolved,
        closed: Math.max(0, baseResolved - (i % 2)),
        reopened: i % 5 === 0 ? 1 : 0
      });
    }

    const statusMix = groupCount(tickets, t => t.status || 'New');
    const priorityMix = groupCount(tickets, t => t.priority || 'Medium');
    const channelMix = groupCount(tickets, t => t.channel || 'Portal');
    const categoryMix = groupCount(tickets, t => t.department || t.category || 'General');

    const agents = state.users
      .filter(u => ['agent', 'admin', 'super_admin', 'company_admin', 'org_admin', 'support_manager', 'manager'].includes(String(u.role || '').toLowerCase()))
      .map(u => {
        const mine = tickets.filter(t => t.assigneeId === u.id || t.assigneeName === u.name || t.supportPersonName === u.name);
        const resCnt = mine.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;
        const openCnt = mine.length - resCnt;
        const tats = mine.filter(t => t.tatHours != null).map(t => Number(t.tatHours));
        const avgHrs = tats.length ? Math.round((tats.reduce((a, b) => a + b, 0) / tats.length) * 10) / 10 : 3.2;
        const uCsat = state.csat.filter(c => c.supportPersonName === u.name);
        const avgCsat = uCsat.length ? Math.round((uCsat.reduce((a, b) => a + b.rating, 0) / uCsat.length) * 10) / 10 : null;
        return {
          id: u.id, name: u.name, department: u.departmentId || 'IT Support', role: u.role,
          assigned: mine.length, open: openCnt, resolved: resCnt,
          comments: state.comments.filter(c => c.authorId === u.id || c.authorName === u.name).length,
          reopened: 0,
          breached: mine.filter(t => t.status !== 'Resolved' && t.status !== 'Closed' && String(t.slaStatus || '').toLowerCase().includes('breach')).length,
          avgResolutionHrs: avgHrs,
          csat: avgCsat
        };
      });

    const deptNames = [...new Set(tickets.map(t => t.department || 'General'))];
    const departments = deptNames.map(dn => {
      const dt = tickets.filter(t => (t.department || 'General') === dn);
      const resCnt = dt.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;
      const tats = dt.filter(t => t.tatHours != null).map(t => Number(t.tatHours));
      return {
        department: dn, created: dt.length, open: dt.length - resCnt, resolved: resCnt,
        reopened: 0, avgFirstResponseMins: 28,
        avgResolutionHrs: tats.length ? Math.round((tats.reduce((a, b) => a + b, 0) / tats.length) * 10) / 10 : 4.2,
        csat: 4.7
      };
    });

    const csatCount = state.csat.length;
    const csatAvg = csatCount ? Math.round((state.csat.reduce((a, b) => a + Number(b.rating || 0), 0) / csatCount) * 10) / 10 : 4.8;
    const detractors = state.csat.filter(c => Number(c.rating) <= 2).length;
    const promoters = state.csat.filter(c => Number(c.nps || 0) >= 9).length;
    const nps = csatCount ? Math.round(((promoters - detractors) / csatCount) * 100) : 72;

    const meanCreated = Math.round((trend.reduce((a, b) => a + b.created, 0) / Math.max(1, trend.length)) * 10) / 10;
    const variance = trend.reduce((a, b) => a + Math.pow(b.created - meanCreated, 2), 0) / Math.max(1, trend.length);
    const sdCreated = Math.round(Math.sqrt(variance) * 10) / 10;

    const anomalyItems = trend
      .filter(pt => sdCreated > 0 && Math.abs((pt.created - meanCreated) / sdCreated) >= 2)
      .map(pt => ({
        date: pt.label, type: 'volume',
        direction: pt.created >= meanCreated ? 'spike' : 'drop',
        value: pt.created, mean: meanCreated,
        zscore: Math.round(((pt.created - meanCreated) / sdCreated) * 100) / 100,
        message: `Ticket volume deviated noticeably from the ${days}-day baseline.`
      }));

    // 7x24 heatmap matrix
    const heatmap = Array.from({ length: 7 }, (_, dIdx) =>
      Array.from({ length: 24 }, (_, hrIdx) => {
        const workBoost = (hrIdx >= 9 && hrIdx <= 18 && dIdx >= 1 && dIdx <= 5) ? 2 : 0;
        return ((dIdx * 3 + hrIdx) % 4 === 0 ? 1 : 0) + workBoost;
      })
    );
    tickets.forEach(t => {
      if (!t.createdTs) return;
      const dt = new Date(t.createdTs);
      heatmap[dt.getDay()][dt.getHours()] += 2;
    });

    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayCounts = weekdays.map((dayName, idx) => ({ label: dayName, value: heatmap[idx].reduce((a, b) => a + b, 0) }));
    const peakDayObj = dayCounts.slice().sort((a, b) => b.value - a.value)[0] || { label: 'Tue', value: 0 };
    const hourCounts = Array.from({ length: 24 }, (_, h) => ({ label: `${h}:00`, value: heatmap.reduce((s, row) => s + row[h], 0) }));
    const peakHourObj = hourCounts.slice().sort((a, b) => b.value - a.value)[0] || { label: '11:00', value: 0 };

    const next7 = Array.from({ length: 7 }, (_, idx) => {
      const dt = new Date(Date.now() + (idx + 1) * day);
      const pred = Math.max(2, Math.round(meanCreated + (idx % 3) - 1));
      return {
        label: dt.toLocaleDateString('en-GB', { weekday: 'short' }),
        predicted: pred,
        low: Math.max(1, pred - 2),
        high: pred + 3
      };
    });

    res.json({
      data: {
        days,
        trend,
        statusMix,
        priorityMix,
        channelMix,
        categoryMix,
        csat: { avgRating: csatAvg, nps, responses: csatCount, detractors },
        agents,
        departments,
        sla: {
          firstResponse: { pct: 92.5, met: Math.max(1, Math.round(total * 0.92)), total },
          resolution: { pct: total ? Math.round(((total - breachedOpen) / total) * 1000) / 10 : 100, met: total - breachedOpen, total },
          breachedOpen
        },
        reopen: {
          reopenLimit: 3,
          totalReopened: 0,
          reopenRate: 0,
          avgReopens: 0,
          limitReached: 0,
          distribution: [{ label: '0 re-opens', value: total }],
          byDepartment: [],
          byReason: [],
          recent: []
        },
        predictions: {
          model: 'Linear Trend + Moving Average (Demo)',
          trendDirection: 'stable',
          slope: 0.24,
          r2: 0.78,
          expectedWeeklyVolume: next7.reduce((a, b) => a + b.predicted, 0),
          peakDay: { day: peakDayObj.label, counts: dayCounts },
          peakHour: { hour: parseInt(peakHourObj.label, 10) || 11, counts: hourCounts },
          avgResolutionHrs: 3.4,
          next7,
          classifier: { accuracy: 88, sample: Math.max(total, 12) },
          riskyTickets: openTickets.slice(0, 5).map(t => ({
            id: t.id, subject: t.subject, priority: t.priority, status: t.status,
            risk: String(t.slaStatus || '').toLowerCase().includes('breach') ? 86 : (String(t.priority || '').includes('P1') || t.priority === 'Critical' ? 68 : 34)
          }))
        },
        anomalies: {
          count: anomalyItems.length,
          baseline: { meanCreated, sdCreated, days },
          items: anomalyItems
        },
        heatmap
      }
    });
  });

  app.post('/api/csatSummary', (req, res) => {
    const recent = state.csat.map(r => ({
      id: r.id, ticketId: r.ticketId,
      displayNo: '#' + String(r.ticketId).replace(/^TICK-/, ''),
      subject: (state.tickets.find(t => t.id === r.ticketId) || {}).subject || 'Support Ticket Resolution',
      department: 'Technical Support', rating: r.rating, nps: r.nps, comment: r.feedback,
      supportPersonName: r.supportPersonName, clientName: r.requesterEmail.split('@')[0],
      clientEmail: r.requesterEmail, companyName: 'StackDrove',
      at: new Date(r.createdTs).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      createdTs: r.createdTs
    }));
    const avg = recent.reduce((a, b) => a + b.rating, 0) / Math.max(1, recent.length);
    res.json({
      data: {
        responses: recent.length, avgRating: Math.round(avg * 10) / 10, nps: 72,
        promoters: 2, passives: 1, detractors: 0,
        distribution: [5, 4, 3, 2, 1].map(star => ({ rating: star, count: recent.filter(r => r.rating === star).length })),
        recent,
        agentLeaderboard: [
          { name: 'Rohit Sharma', totalClosed: 1, feedbackCount: 1, avgRating: 5, positiveCount: 1, negativeCount: 0, satisfactionPct: 100, badge: 'Top Performer' },
          { name: 'Priya Mehta', totalClosed: 1, feedbackCount: 1, avgRating: 5, positiveCount: 1, negativeCount: 0, satisfactionPct: 100, badge: 'Top Performer' },
          { name: 'Bob Agent', totalClosed: 0, feedbackCount: 1, avgRating: 4, positiveCount: 1, negativeCount: 0, satisfactionPct: 100, badge: 'Good' }
        ],
        fiveStarCount: recent.filter(r => r.rating === 5).length,
        positiveCount: recent.filter(r => r.rating >= 4).length,
        criticalCount: 0, neutralCount: 0,
        topEngineer: { name: 'Rohit Sharma', avgRating: 5, feedbackCount: 1 }
      }
    });
  });

  app.post('/api/getSurveyByToken', (req, res) => {
    res.json({ data: { ticketId: 'TICK-20591', subject: 'Password reset completed', supportPersonName: 'Rohit Sharma', alreadySubmitted: false } });
  });
  app.post('/api/submitSurvey', (req, res) => res.json({ data: { success: true } }));
  app.post('/api/getReportSettings', (req, res) => res.json({ data: state.reportSettings }));
  app.post('/api/saveReportSettings', (req, res) => { state.reportSettings = Object.assign(state.reportSettings, req.body); res.json({ data: { success: true } }); });
  app.post('/api/generatePdfReport', (req, res) => res.json({ data: { fileName: 'demo_report.pdf', size: '142 KB', url: '#', viewUrl: '#' } }));
  app.post('/api/sendReportNow', (req, res) => res.json({ data: { sent: 1, withPdf: true } }));
  app.post('/api/previewReportHtml', (req, res) => res.json({ data: { html: '<div style="padding:20px"><h3>Demo Report Preview</h3><p>Total tickets: ' + state.tickets.length + '</p></div>' } }));
  app.post('/api/exportTicketsCsv', (req, res) => {
    const csv = ['ID,Subject,Status,Priority'].concat(state.tickets.map(t => `${t.id},"${t.subject}",${t.status},${t.priority}`)).join('\n');
    res.json({ data: { filename: 'tickets_demo.csv', csv } });
  });
  app.post('/api/exportAuditCsv', (req, res) => {
    const csv = ['ID,Action,User,Details'].concat(state.auditLogs.map(a => `${a.id},${a.action},"${a.userName}","${a.details}"`)).join('\n');
    res.json({ data: { filename: 'audit_demo.csv', csv } });
  });

  // ---------------- Users, Roles & Permissions ----------------
  app.post('/api/listUsers', (req, res) => {
    const b = req.body || {};
    let list = state.users.slice();
    if (b.organizationId) list = list.filter(u => u.organizationId === b.organizationId);
    if (b.query && b.query.trim()) {
      const q = b.query.trim().toLowerCase();
      list = list.filter(u => (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q) || (u.jobTitle || '').toLowerCase().includes(q));
    }
    if (b.role) list = list.filter(u => u.role === b.role);
    if (b.departmentId) list = list.filter(u => u.departmentId === b.departmentId);
    if (b.active === 'true' || b.active === true) list = list.filter(u => (u.status || 'Active').toLowerCase() === 'active');
    if (b.active === 'false' || b.active === false) list = list.filter(u => (u.status || 'Active').toLowerCase() !== 'active');

    const items = list.map(enrichUser);
    res.json({
      data: {
        items,
        stats: {
          total: items.length,
          active: items.filter(u => u.isActive).length,
          inactive: items.filter(u => !u.isActive).length,
          pending: state.invites.filter(i => i.status === 'Pending').length
        }
      }
    });
  });

  app.post('/api/saveUser', (req, res) => {
    const b = req.body || {};
    if (b.id) {
      const u = state.users.find(x => x.id === b.id);
      if (u && isProtectedUser(u)) {
        if (b.status && String(b.status).toLowerCase() !== 'active') {
          return res.status(403).json({ error: 'Cannot deactivate or remove the Primary Company Admin.' });
        }
        Object.assign(u, { name: b.name || u.name, email: b.email || u.email, phone: b.phone ?? u.phone, jobTitle: b.jobTitle ?? u.jobTitle, departmentId: b.departmentId ?? u.departmentId, status: 'Active' });
        return res.json({ data: { success: true, id: b.id } });
      }
      if (u) Object.assign(u, { name: b.name || u.name, email: b.email || u.email, role: b.role === 'company_admin' ? 'org_admin' : (b.role || u.role), phone: b.phone ?? u.phone, jobTitle: b.jobTitle ?? u.jobTitle, departmentId: b.departmentId ?? u.departmentId, status: b.status || u.status });
      return res.json({ data: { success: true, id: b.id } });
    }
    const id = 'USR-' + Math.floor(1000 + Math.random() * 9000);
    const safeRole = b.role === 'company_admin' ? 'org_admin' : (b.role || 'agent');
    state.users.push({ id, organizationId: b.organizationId || 'ORG-DEFAULT', name: b.name || 'New User', email: b.email || `${id.toLowerCase()}@local.test`, role: safeRole, isProtected: false, phone: b.phone || '', jobTitle: b.jobTitle || '', departmentId: b.departmentId || 'IT', status: 'Active', permissionsJson: null });
    res.json({ data: { success: true, id } });
  });

  app.post('/api/assignCompanyAdmin', (req, res) => {
    const { userId, grant, fallbackRole, actorId } = req.body || {};
    const u = state.users.find(x => x.id === userId);
    if (!u) return res.status(404).json({ error: 'User not found' });
    if (isProtectedUser(u)) {
      return res.status(403).json({ error: 'The Primary Company Admin is permanently protected and cannot be modified or demoted.' });
    }
    u.role = grant ? 'org_admin' : (fallbackRole || 'agent');
    u.permissionsJson = JSON.stringify(getDefaultPermissionsForRole(u.role));
    u.assignedAdminBy = grant ? (actorId || 'company_admin') : null;
    logAudit(grant ? 'GRANT_COMPANY_ADMIN' : 'REVOKE_COMPANY_ADMIN', 'user', userId, `${grant ? 'Assigned' : 'Revoked'} Company Admin rights for ${u.email}`);
    res.json({ data: { success: true, role: u.role, userId } });
  });

  app.post('/api/saveUserPermissions', (req, res) => {
    const { userId, permissions } = req.body || {};
    const u = state.users.find(x => x.id === userId);
    if (u) {
      const next = Object.assign({}, permissions || {});
      if (isProtectedUser(u)) Object.assign(next, getDefaultPermissionsForRole('company_admin'));
      u.permissionsJson = JSON.stringify(next);
    }
    logAudit('UPDATE_PERMISSIONS', 'user', userId, 'Updated granular permissions');
    res.json({ data: { success: true } });
  });

  app.post('/api/deleteUser', (req, res) => {
    const { id } = req.body || {};
    const target = state.users.find(u => u.id === id);
    if (target && isProtectedUser(target)) {
      return res.status(403).json({ error: 'Cannot delete or remove the Primary Company Admin. This account is permanently protected.' });
    }
    const idx = state.users.findIndex(u => u.id === id);
    if (idx >= 0) {
      const [removed] = state.users.splice(idx, 1);
      state.recycleBinUsers.push({ ...removed, status: 'Deleted' });
    }
    res.json({ data: { success: true } });
  });

  app.post('/api/listRecycleBinUsers', (req, res) => res.json({ data: { items: state.recycleBinUsers } }));
  app.post('/api/restoreUser', (req, res) => {
    const { id } = req.body || {};
    const idx = state.recycleBinUsers.findIndex(u => u.id === id);
    if (idx >= 0) {
      const [u] = state.recycleBinUsers.splice(idx, 1);
      u.status = 'Active';
      state.users.push(u);
    }
    res.json({ data: { success: true } });
  });

  app.post('/api/bulkUpdateUsers', (req, res) => {
    const { userIds, ids, action, value } = req.body || {};
    const list = Array.isArray(userIds) ? userIds : (Array.isArray(ids) ? ids : []);
    let modified = 0, skippedProtected = 0;
    list.forEach(uid => {
      const u = state.users.find(x => x.id === uid);
      if (!u) return;
      if (isProtectedUser(u) && (action === 'deactivate' || action === 'delete' || action === 'setRole')) {
        skippedProtected++;
        return;
      }
      if (action === 'activate') { u.status = 'Active'; modified++; }
      else if (action === 'deactivate') { u.status = 'Inactive'; modified++; }
      else if (action === 'setDepartment') { u.departmentId = value; modified++; }
      else if (action === 'setRole' && value !== 'company_admin') { u.role = value; modified++; }
      else if (action === 'delete') { state.users = state.users.filter(x => x.id !== uid); modified++; }
    });
    res.json({ data: { success: true, updated: modified, modified, skippedProtected } });
  });
  app.post('/api/listRoles', (req, res) => {
    const roles = ['admin', 'support_manager', 'agent', 'user'].map(r => ({
      roleId: r, roleName: r, description: `Default ${r} role`, permissions: getDefaultPermissionsForRole(r)
    }));
    res.json({ data: { items: roles } });
  });

  app.post('/api/listOrgInvites', (req, res) => res.json({ data: { items: state.invites } }));
  app.post('/api/inviteUserToOrg', (req, res) => {
    const { organizationId, email, role } = req.body || {};
    const inv = { id: 'INV-' + Math.floor(10000 + Math.random() * 90000), organizationId: organizationId || 'ORG-DEFAULT', email, role: role || 'agent', token: uuidv4(), status: 'Pending', createdTs: Date.now(), expiresTs: Date.now() + 7 * day };
    state.invites.unshift(inv);
    res.json({ data: { success: true, inviteId: inv.id, token: inv.token } });
  });
  app.post('/api/bulkInviteUsers', (req, res) => res.json({ data: { success: true, invited: ((req.body && req.body.emails) || []).length } }));
  app.post('/api/resendOrgInvite', (req, res) => res.json({ data: { success: true, token: uuidv4() } }));
  app.post('/api/revokeOrgInvite', (req, res) => { state.invites = state.invites.filter(i => i.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });
  app.post('/api/listEmailLogs', (req, res) => res.json({ data: { items: state.auditLogs.filter(a => a.action.includes('INVITE')) } }));

  // ---------------- Departments, Rules, Replies, Templates, KB ----------------
  app.post('/api/listDepartments', (req, res) => {
    const items = state.departments.map(d => {
      const agents = state.users.filter(u => (u.departmentId === d.id || u.departmentId === d.name) && u.role !== 'user');
      const openTickets = state.tickets.filter(t => t.department === d.name && t.status !== 'Resolved' && t.status !== 'Closed').length;
      return { ...d, agents, agentCount: agents.length, openTickets };
    });
    res.json({ data: { items } });
  });
  app.post('/api/saveDepartment', (req, res) => {
    const b = req.body || {};
    const id = b.id || ('DEP-' + Math.floor(100 + Math.random() * 900));
    const idx = state.departments.findIndex(d => d.id === id);
    const obj = { id, organizationId: b.organizationId || 'ORG-DEFAULT', name: b.name, description: b.description || '', slaFirstResponseHrs: b.slaFirstResponseHrs || 4, slaResolutionHrs: b.slaResolutionHrs || 24, emailAlias: b.emailAlias || '' };
    if (idx >= 0) state.departments[idx] = obj; else state.departments.push(obj);
    res.json({ data: { success: true, id } });
  });
  app.post('/api/deleteDepartment', (req, res) => { state.departments = state.departments.filter(d => d.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });

  app.post('/api/listRules', (req, res) => res.json({ data: { items: state.rules } }));
  app.post('/api/saveRule', (req, res) => {
    const b = req.body || {};
    const id = b.id || ('RUL-' + Math.floor(1000 + Math.random() * 9000));
    const idx = state.rules.findIndex(r => r.id === id);
    const obj = { ...b, id, organizationId: b.organizationId || 'ORG-DEFAULT', isActive: b.isActive === undefined ? 1 : b.isActive, createdTs: Date.now() };
    if (idx >= 0) state.rules[idx] = obj; else state.rules.unshift(obj);
    res.json({ data: { success: true, id } });
  });
  app.post('/api/toggleRule', (req, res) => {
    const r = state.rules.find(x => x.id === (req.body && req.body.id));
    if (r) r.isActive = r.isActive ? 0 : 1;
    res.json({ data: { success: true } });
  });
  app.post('/api/deleteRule', (req, res) => { state.rules = state.rules.filter(r => r.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });
  app.post('/api/runEscalationEngine', (req, res) => res.json({ data: { success: true, escalated: 1 } }));
  app.post('/api/runAutoClose', (req, res) => res.json({ data: { success: true, closed: 0 } }));

  app.post('/api/listSavedReplies', (req, res) => res.json({ data: { items: state.savedReplies } }));
  app.post('/api/saveSavedReply', (req, res) => {
    const b = req.body || {};
    const id = b.id || ('SR-' + Math.floor(1000 + Math.random() * 9000));
    const idx = state.savedReplies.findIndex(r => r.id === id);
    const obj = { id, organizationId: 'ORG-DEFAULT', title: b.title, body: b.body, category: b.category || 'General', isActive: 1, createdTs: Date.now() };
    if (idx >= 0) state.savedReplies[idx] = obj; else state.savedReplies.unshift(obj);
    res.json({ data: { success: true, id } });
  });
  app.post('/api/deleteSavedReply', (req, res) => { state.savedReplies = state.savedReplies.filter(r => r.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });

  app.post('/api/listTemplates', (req, res) => res.json({ data: { items: state.templates } }));
  app.post('/api/saveTemplate', (req, res) => {
    const b = req.body || {};
    const id = b.id || ('TPL-' + Math.floor(1000 + Math.random() * 9000));
    const idx = state.templates.findIndex(t => t.id === id);
    const obj = { id, organizationId: 'ORG-DEFAULT', name: b.name || b.title, body: b.body, category: b.category || 'General', createdTs: Date.now() };
    if (idx >= 0) state.templates[idx] = obj; else state.templates.unshift(obj);
    res.json({ data: { success: true, id } });
  });
  app.post('/api/deleteTemplate', (req, res) => { state.templates = state.templates.filter(t => t.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });

  app.post('/api/listArticles', (req, res) => res.json({ data: { items: state.articles } }));
  app.post('/api/getArticle', (req, res) => {
    const a = state.articles.find(x => x.id === (req.body && req.body.id));
    if (!a) return res.status(404).json({ error: 'Article not found' });
    a.views++;
    res.json({ data: a });
  });
  app.post('/api/saveArticle', (req, res) => {
    const b = req.body || {};
    const id = b.id || ('KB-' + Math.floor(1000 + Math.random() * 9000));
    const idx = state.articles.findIndex(a => a.id === id);
    const obj = { ...b, id, authorName: currentUser().name, status: b.status || 'Published', views: 0, helpfulCount: 0, notHelpfulCount: 0, createdTs: Date.now(), updatedTs: Date.now() };
    if (idx >= 0) state.articles[idx] = obj; else state.articles.unshift(obj);
    res.json({ data: { success: true, id } });
  });
  app.post('/api/voteArticle', (req, res) => {
    const a = state.articles.find(x => x.id === (req.body && req.body.id));
    if (a) { if (req.body.helpful) a.helpfulCount++; else a.notHelpfulCount++; }
    res.json({ data: { success: true } });
  });

  app.post('/api/getAuditLogs', (req, res) => res.json({ data: { items: state.auditLogs } }));
  // Structured system config matching Views.Settings & configMap contract
  state.config = {
    ticket_prefix: { value: 'TICK-', type: 'text', description: 'Prefix added to newly generated ticket IDs.' },
    default_priority: { value: 'Medium', type: 'select', description: 'Default urgency assigned when not specified.' },
    default_status: { value: 'Trouble Ticket', type: 'select', description: 'Initial queue status for incoming tickets.' },
    reopen_limit: { value: 2, type: 'number', description: 'Maximum times a closed ticket can be re-opened.' },
    reopen_window_days: { value: 7, type: 'number', description: 'Days after closing during which re-open is permitted.' },
    reopen_requires_comment: { value: true, type: 'boolean', description: 'Require a reason note when re-opening a ticket.' },
    allow_agent_reopen: { value: true, type: 'boolean', description: 'Allow agents (not only admins) to re-open closed tickets.' },
    sla_first_response_hrs: { value: 4, type: 'number', description: 'Default target for first agent response (hours).' },
    sla_resolution_hrs: { value: 24, type: 'number', description: 'Default target for full resolution (hours).' },
    business_hours_only: { value: true, type: 'boolean', description: 'Pause SLA countdowns outside operating hours & holidays.' },
    escalation_enabled: { value: true, type: 'boolean', description: 'Automatically escalate tickets breaching SLA targets.' },
    auto_close_enabled: { value: true, type: 'boolean', description: 'Automatically close resolved tickets after inactivity.' },
    auto_close_days: { value: 5, type: 'number', description: 'Days in Resolved state before auto-closing.' },
    survey_enabled: { value: true, type: 'boolean', description: 'Send CSAT & NPS survey link after ticket closure.' },
    survey_delay_hours: { value: 24, type: 'number', description: 'Hours to wait after resolution before sending survey.' },
    email_notifications: { value: true, type: 'boolean', description: 'Send email alerts on assignments, replies, and SLA risks.' },
    allow_signup: { value: true, type: 'boolean', description: 'Allow self-service portal registration on the login screen.' },
    two_factor_required: { value: false, type: 'boolean', description: 'Require 2FA verification for admin accounts.' },
    from_name: { value: 'StackDrove Support', type: 'text', description: 'Display name used on outbound notification emails.' },
    reply_to_email: { value: 'support@stackdrove.com', type: 'text', description: 'Default reply-to address for customer emails.' },
    attachment_max_mb: { value: 25, type: 'number', description: 'Maximum upload size per ticket attachment (MB).' },
    lock_ttl_seconds: { value: 300, type: 'number', description: 'Collision lock expiry when editing a ticket (seconds).' },
    poll_seconds: { value: 30, type: 'number', description: 'Background refresh interval for notifications and counts.' },
    app_name: { value: 'StackDrove', type: 'text', description: 'Organization workspace name shown across the portal.' },
    brand_color: { value: '#D94F1E', type: 'text', description: 'Primary brand accent hex color.' },
    timezone: { value: 'Asia/Kolkata', type: 'select', description: 'Default timezone for timestamps, SLAs, and reports.' },
    date_format: { value: 'DD/MM/YYYY', type: 'select', description: 'Display format for dates across tables and exports.' },
    retention_days: { value: 365, type: 'number', description: 'Archive tickets older than this many days.' }
  };

  app.post('/api/configMap', (req, res) => res.json({ data: { config: state.config } }));
  app.post('/api/saveConfig', (req, res) => {
    const changes = (req.body && req.body.changes) || {};
    Object.keys(changes).forEach(k => {
      if (state.config[k]) state.config[k].value = changes[k];
      else state.config[k] = { value: changes[k], type: typeof changes[k] === 'boolean' ? 'boolean' : 'text', description: '' };
    });
    if (changes.app_name) state.generalSettings.company.name = String(changes.app_name);
    logAudit('SAVE_CONFIG', 'settings', 'ORG-DEFAULT', `Updated ${Object.keys(changes).length} settings`);
    res.json({ data: { success: true, config: state.config } });
  });
  app.post('/api/healthCheck', (req, res) => {
    res.json({
      data: {
        version: '2.5-StackDrove (Mock Mode)',
        emailQuota: 'Unlimited (Mock SMTP)',
        triggers: ['hourlyEscalation', 'hourlyAutoClose', 'dailySummaryReport'],
        spreadsheet: '#',
        drive: '#',
        checks: [
          { sheet: 'tickets', rows: state.tickets.length, exists: true, headersOk: true },
          { sheet: 'users', rows: state.users.length, exists: true, headersOk: true },
          { sheet: 'departments', rows: state.departments.length, exists: true, headersOk: true },
          { sheet: 'comments', rows: state.comments.length, exists: true, headersOk: true },
          { sheet: 'csat_ratings', rows: state.csat.length, exists: true, headersOk: true },
          { sheet: 'automation_rules', rows: state.rules.length, exists: true, headersOk: true },
          { sheet: 'saved_replies', rows: state.savedReplies.length, exists: true, headersOk: true },
          { sheet: 'templates', rows: state.templates.length, exists: true, headersOk: true },
          { sheet: 'holidays', rows: state.holidays.length, exists: true, headersOk: true },
          { sheet: 'audit_logs', rows: state.auditLogs.length, exists: true, headersOk: true }
        ]
      }
    });
  });
  app.post('/api/listTriggers', (req, res) => {
    res.json({
      data: {
        triggers: [
          { handler: 'hourlyEscalation', source: 'Every 1 hour · SLA escalation check' },
          { handler: 'hourlyAutoClose', source: 'Every 1 hour · Close inactive resolved tickets' },
          { handler: 'dailySummaryReport', source: 'Daily at 08:00 · Ops digest & CSAT survey dispatch' }
        ]
      }
    });
  });
  app.post('/api/installTriggers', (req, res) => res.json({ data: { success: true } }));
  app.post('/api/sendDueSurveys', (req, res) => res.json({ data: { success: true, sent: 2 } }));

  // ---------------- Notifications ----------------
  app.post('/api/getMyNotifications', (req, res) => {
    res.json({ data: { items: state.notifications, unread: state.notifications.filter(n => !n.isRead).length } });
  });
  app.post('/api/markNotificationRead', (req, res) => {
    const n = state.notifications.find(x => x.id === (req.body && req.body.id));
    if (n) n.isRead = 1;
    res.json({ data: { success: true } });
  });
  app.post('/api/markAllNotificationsRead', (req, res) => { state.notifications.forEach(n => n.isRead = 1); res.json({ data: { success: true } }); });
  app.post('/api/deleteNotification', (req, res) => { state.notifications = state.notifications.filter(n => n.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });
  app.post('/api/clearAllNotifications', (req, res) => { state.notifications = []; res.json({ data: { success: true } }); });
  app.post('/api/getNotificationPrefs', (req, res) => res.json({ data: state.notifPrefs }));
  app.post('/api/saveNotificationPrefs', (req, res) => { state.notifPrefs = Object.assign(state.notifPrefs, req.body); res.json({ data: { success: true } }); });
  app.post('/api/sendTestNotification', (req, res) => {
    state.notifications.unshift({ id: 'NTF-TEST-' + Math.floor(1000 + Math.random() * 9000), userId: currentUser().id, title: 'Test Notification', body: 'In-memory notification works!', type: 'info', link: '#dashboard', isRead: 0, createdTs: Date.now() });
    res.json({ data: { success: true } });
  });

  // ---------------- Holidays & General Settings ----------------
  app.post('/api/getHolidaySettings', (req, res) => {
    const formatted = state.holidays.map((h, idx) => ({
      id: h.id, sNo: idx + 1, holidayDate: h.holidayDate, date: h.holidayDate,
      description: h.description, isActive: Boolean(h.isActive), active: h.isActive ? 'Yes' : 'No', createdTs: h.createdTs
    }));
    res.json({ data: { weeklyOff: state.generalSettings.weeklyOffDays, weeklyOffSummary: state.generalSettings.weeklyOffDays.join(', ') || 'None', holidays: formatted, total: formatted.length } });
  });
  app.post('/api/saveWeeklyOff', (req, res) => { state.generalSettings.weeklyOffDays = (req.body && req.body.weeklyOff) || []; res.json({ data: { success: true } }); });
  app.post('/api/saveHoliday', (req, res) => {
    const b = req.body || {};
    const id = b.id || ('HOL-' + Math.floor(1000 + Math.random() * 9000));
    const idx = state.holidays.findIndex(h => h.id === id);
    const obj = { id, organizationId: 'ORG-DEFAULT', holidayDate: b.holidayDate || b.date, description: b.description || 'Holiday', isActive: b.isActive !== false, createdTs: Date.now() };
    if (idx >= 0) state.holidays[idx] = obj; else state.holidays.unshift(obj);
    res.json({ data: { success: true, id } });
  });
  app.post('/api/deleteHoliday', (req, res) => { state.holidays = state.holidays.filter(h => h.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });
  app.post('/api/importHolidays', (req, res) => res.json({ data: { success: true, imported: 0 } }));
  app.post('/api/checkHoliday', (req, res) => res.json({ data: { isHoliday: false } }));

  app.post('/api/getGeneralSettings', (req, res) => {
    const gs = state.generalSettings;
    res.json({ data: { organizationId: gs.organizationId, weeklyOff: gs.weeklyOffDays, email: gs.email, company: gs.company, storage: gs.storage, officeHours: gs.officeHours, security: gs.security } });
  });
  app.post('/api/saveGeneralSettings', (req, res) => {
    const b = req.body || {};
    if (b.email) state.generalSettings.email = Object.assign(state.generalSettings.email, b.email);
    if (b.company) state.generalSettings.company = Object.assign(state.generalSettings.company, b.company);
    if (b.storage) state.generalSettings.storage = Object.assign(state.generalSettings.storage, b.storage);
    if (b.officeHours) state.generalSettings.officeHours = Object.assign(state.generalSettings.officeHours, b.officeHours);
    if (b.security) state.generalSettings.security = Object.assign(state.generalSettings.security, b.security);
    res.json({ data: { success: true } });
  });

  // ---------------- Integrations, Backups & Super Admin ----------------
  app.post('/api/listCustomFields', (req, res) => res.json({ data: { items: state.customFields } }));
  app.post('/api/saveCustomField', (req, res) => {
    const b = req.body || {};
    const id = b.id || ('CF-' + Math.floor(1000 + Math.random() * 9000));
    state.customFields.push({ ...b, id });
    res.json({ data: { success: true, id } });
  });
  app.post('/api/deleteCustomField', (req, res) => { state.customFields = state.customFields.filter(c => c.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });

  app.post('/api/listApiKeys', (req, res) => res.json({ data: { items: state.apiKeys } }));
  app.post('/api/createApiKey', (req, res) => {
    const id = 'KEY-' + Math.floor(1000 + Math.random() * 9000);
    const apiKey = 'hd_mock_' + uuidv4().replace(/-/g, '').slice(0, 20);
    state.apiKeys.unshift({ id, keyName: (req.body && req.body.keyName) || 'New Key', apiKey, permissionsJson: '["ticket.read"]', createdTs: Date.now() });
    res.json({ data: { success: true, id, apiKey } });
  });
  app.post('/api/deleteApiKey', (req, res) => { state.apiKeys = state.apiKeys.filter(k => k.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });

  app.post('/api/listConnectors', (req, res) => {
    const org = (req.body && req.body.organizationId) || 'ORG-DEFAULT';
    res.json({ data: { items: state.connectors.filter(c => (c.organizationId || 'ORG-DEFAULT') === org), organizationId: org } });
  });
  app.post('/api/saveConnector', (req, res) => {
    const b = req.body || {};
    const org = b.organizationId || 'ORG-DEFAULT';
    const existing = b.id ? state.connectors.find(c => c.id === b.id) : null;
    if (existing) {
      Object.assign(existing, {
        provider: b.provider || existing.provider,
        name: b.name || existing.name,
        configJson: typeof b.config === 'object' ? JSON.stringify(b.config) : (b.configJson || existing.configJson),
        eventsJson: Array.isArray(b.events) ? JSON.stringify(b.events) : (b.eventsJson || existing.eventsJson),
        isEnabled: b.isEnabled === undefined ? existing.isEnabled : (b.isEnabled ? 1 : 0),
        lastStatus: 'Configured'
      });
      return res.json({ data: { success: true, id: existing.id } });
    }
    const id = 'CONN-' + String(b.provider || 'APP').toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);
    state.connectors.push({
      id, organizationId: org, provider: b.provider, name: b.name,
      configJson: typeof b.config === 'object' ? JSON.stringify(b.config) : (b.config || '{}'),
      eventsJson: Array.isArray(b.events) ? JSON.stringify(b.events) : '[]',
      isEnabled: b.isEnabled === undefined ? 1 : (b.isEnabled ? 1 : 0),
      lastStatus: 'Ready (Mock)'
    });
    res.json({ data: { success: true, id } });
  });
  app.post('/api/toggleConnector', (req, res) => {
    const c = state.connectors.find(x => x.id === (req.body && req.body.id));
    if (c) c.isEnabled = (req.body && req.body.isEnabled !== undefined) ? (req.body.isEnabled ? 1 : 0) : (c.isEnabled ? 0 : 1);
    res.json({ data: { success: true } });
  });
  app.post('/api/deleteConnector', (req, res) => { state.connectors = state.connectors.filter(c => c.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });
  app.post('/api/testConnector', (req, res) => {
    const b = req.body || {};
    const org = b.organizationId || 'ORG-DEFAULT';
    const log = {
      id: 'LOG-' + Math.floor(10000 + Math.random() * 90000),
      organizationId: org, connectorId: b.id || 'CONN-TEST', provider: b.provider || 'webhook',
      event: 'test.ping', targetUrl: (b.config && (b.config.webhookUrl || b.config.targetUrl)) || 'mock://connector',
      payloadJson: JSON.stringify({ event: 'test.ping', organizationId: org }),
      responseCode: 200, responseBody: '{"ok":true,"mock":true}', durationMs: 42, status: 'Success', createdTs: Date.now()
    };
    state.webhookLogs.unshift(log);
    res.json({ data: { success: true, statusCode: 200, durationMs: 42, response: log.responseBody, message: `Connection to ${String(b.provider || 'CONNECTOR').toUpperCase()} tested successfully!` } });
  });
  app.post('/api/listWebhookLogs', (req, res) => {
    const org = (req.body && req.body.organizationId) || 'ORG-DEFAULT';
    res.json({ data: { items: state.webhookLogs.filter(l => (l.organizationId || 'ORG-DEFAULT') === org), organizationId: org } });
  });
  app.post('/api/retryWebhookLog', (req, res) => res.json({ data: { success: true } }));
  function mockInboundWebhook(req, res) {
    const b = req.body || {};
    const org = (req.params && req.params.orgId) || req.headers['x-organization-id'] || b.organizationId || 'ORG-DEFAULT';
    const ticketId = 'TICK-' + Math.floor(20600 + Math.random() * 900);
    state.tickets.unshift({
      id: ticketId, ticketNo: 20600, organizationId: org, subject: b.subject || 'Inbound Webhook Ticket',
      description: b.description || 'Created via inbound webhook', requesterName: b.requesterName || b.requesterEmail || 'Inbound Webhook',
      status: 'New', priority: b.priority || 'Medium', department: b.department || 'IT Support', channel: 'Webhook',
      createdTs: Date.now(), updatedTs: Date.now()
    });
    res.json({ data: { success: true, ticketId, organizationId: org, message: 'Ticket created via inbound webhook (mock)' } });
  }
  app.post('/api/inbound/webhook', mockInboundWebhook);
  app.post('/api/inbound/webhook/:orgId', mockInboundWebhook);
  app.post('/api/listWebhooks', (req, res) => res.json({ data: { items: state.webhooks } }));
  app.post('/api/createWebhook', (req, res) => { const id = 'WH-' + Math.floor(1000 + Math.random() * 9000); state.webhooks.push({ ...req.body, id, isActive: 1, secret: 'whsec_mock' }); res.json({ data: { success: true, id, secret: 'whsec_mock' } }); });
  app.post('/api/deleteWebhook', (req, res) => { state.webhooks = state.webhooks.filter(w => w.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });

  app.post('/api/listSlaPolicies', (req, res) => res.json({ data: { items: state.slaPolicies } }));
  app.post('/api/saveSlaPolicy', (req, res) => { const id = 'SLA-' + Math.floor(100 + Math.random() * 900); state.slaPolicies.push({ ...req.body, id }); res.json({ data: { success: true, id } }); });
  app.post('/api/deleteSlaPolicy', (req, res) => { state.slaPolicies = state.slaPolicies.filter(s => s.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });
  app.post('/api/listArchivedTickets', (req, res) => res.json({ data: { items: state.archives } }));
  app.post('/api/archiveOldTickets', (req, res) => res.json({ data: { success: true, archived: 0 } }));

  app.post('/api/listDatabaseBackups', (req, res) => res.json({ data: { items: state.backups } }));
  app.post('/api/listBackups', (req, res) => res.json({ data: { items: state.backups } }));
  app.post('/api/createDatabaseBackup', (req, res) => {
    const snap = { id: 'SNAP-' + Date.now(), sizeMb: (1.2 + state.tickets.length * 0.05).toFixed(2), ticketCount: state.tickets.length, userCount: state.users.length, orgCount: state.organizations.length, note: (req.body && req.body.note) || 'Manual mock snapshot', status: 'Verified', createdTs: Date.now() };
    state.backups.unshift(snap);
    res.json({ data: { success: true, snapshotId: snap.id, sizeMb: snap.sizeMb, ticketCount: snap.ticketCount } });
  });
  app.post('/api/restoreDatabaseBackup', (req, res) => res.json({ data: { success: true } }));
  app.post('/api/getSystemHealth', (req, res) => {
    res.json({ data: { status: 'Healthy (Mock Mode)', uptime: Math.floor(process.uptime()) + 's', database: 'In-Memory Mock', memoryMb: Math.round(process.memoryUsage().rss / 1048576), tickets: state.tickets.length, users: state.users.length, organizations: state.organizations.length } });
  });
  app.post('/api/getGlobalConfig', (req, res) => res.json({ data: state.globalConfig }));
  app.post('/api/saveGlobalConfig', (req, res) => { state.globalConfig = Object.assign(state.globalConfig, req.body); res.json({ data: { success: true } }); });

  app.post('/api/listOrganizations', (req, res) => res.json({ data: { items: state.organizations } }));
  app.post('/api/listAllOrganizations', (req, res) => {
    const items = state.organizations.map(o => {
      const orgUsers = state.users.filter(u => u.organizationId === o.id);
      const owner = orgUsers.find(u => u.id === o.ownerUserId) || orgUsers.find(u => isProtectedUser(u));
      return {
        ...o,
        userCount: orgUsers.length,
        adminCount: orgUsers.filter(u => ['company_admin', 'org_admin'].includes(String(u.role || '').toLowerCase())).length,
        ownerUserId: owner ? owner.id : (o.ownerUserId || null),
        ownerName: owner ? owner.name : null,
        ownerEmail: owner ? owner.email : (o.contactEmail || null),
        ticketCount: state.tickets.filter(t => t.organizationId === o.id).length
      };
    });
    res.json({
      data: {
        items,
        stats: {
          total: items.length,
          active: items.filter(o => o.status === 'Active').length,
          suspended: items.filter(o => o.status === 'Suspended').length,
          pending: 0
        }
      }
    });
  });
  app.post('/api/createOrganization', (req, res) => {
    const b = req.body || {};
    const id = 'ORG-' + Math.floor(1000 + Math.random() * 9000);
    state.organizations.unshift({ id, name: b.name, domain: b.domain || '', plan: b.plan || 'Enterprise', planTier: b.plan || 'Enterprise', status: 'Active', createdTs: Date.now() });
    res.json({ data: { success: true, organizationId: id } });
  });
  app.post('/api/saveSuperAdminOrg', (req, res) => {
    const b = req.body || {};
    const id = b.id || ('ORG-' + Math.floor(1000 + Math.random() * 9000));
    const idx = state.organizations.findIndex(o => o.id === id);
    const obj = { ...b, id, status: b.status || 'Active', createdTs: idx >= 0 ? state.organizations[idx].createdTs : Date.now() };
    if (idx >= 0) state.organizations[idx] = Object.assign(state.organizations[idx], obj); else state.organizations.unshift(obj);

    const adminEmail = String(b.ownerEmail || b.contactEmail || '').trim();
    if (adminEmail && id !== 'ORG-DEFAULT') {
      const targetOrg = state.organizations.find(o => o.id === id);
      const existing = state.users.find(u => u.organizationId === id && u.email.toLowerCase() === adminEmail.toLowerCase());
      if (existing) {
        existing.role = 'company_admin';
        existing.isProtected = true;
        if (b.ownerName) existing.name = b.ownerName;
        targetOrg.ownerUserId = existing.id;
      } else if (!targetOrg.ownerUserId) {
        const ownerId = 'USR-' + Math.floor(1000 + Math.random() * 9000);
        state.users.push({
          id: ownerId, organizationId: id, name: b.ownerName || `${b.name || 'Company'} Admin`,
          email: adminEmail, role: 'company_admin', isProtected: true,
          jobTitle: 'Company Admin (Owner)', departmentId: 'IT', status: 'Active', permissionsJson: null
        });
        targetOrg.ownerUserId = ownerId;
      }
    }
    res.json({ data: { success: true, id } });
  });
  app.post('/api/toggleOrgStatus', (req, res) => {
    const o = state.organizations.find(x => x.id === (req.body && req.body.id));
    if (o) o.status = o.status === 'Active' ? 'Suspended' : 'Active';
    res.json({ data: { success: true } });
  });
  app.post('/api/deleteOrganization', (req, res) => { state.organizations = state.organizations.filter(o => o.id !== (req.body && req.body.id)); res.json({ data: { success: true } }); });
  app.post('/api/impersonateTenantOrg', (req, res) => res.json({ data: { success: true, token: 'mock-dev-token' } }));
  app.post('/api/listTenantMembers', (req, res) => res.json({ data: { items: state.users.filter(u => u.organizationId === (req.body && req.body.organizationId)).map(enrichUser) } }));
  app.post('/api/bulkUpdateOrganizations', (req, res) => res.json({ data: { success: true } }));

  // ---------------- Parity Endpoints (Auth, Dashboard, Locks, Actions, AI) ----------------
  app.post('/api/signup', (req, res) => {
    const b = req.body || {};
    const email = String(b.email || '').trim().toLowerCase();
    if (!email) return res.status(400).json({ error: 'Work email is required.' });
    const existing = state.users.find(u => u.email.toLowerCase() === email);
    if (existing) return res.status(400).json({ error: 'An account with this email already exists.' });
    const newUser = {
      id: 'user-' + Math.floor(1000 + Math.random() * 9000),
      organizationId: 'ORG-DEFAULT',
      name: String(b.name || email.split('@')[0]).trim(),
      email,
      role: 'user',
      phone: b.phone || '',
      jobTitle: b.department || 'Requester',
      departmentId: b.department || 'IT Support',
      status: 'Active',
      avatarColor: '#D94F1E',
      permissionsJson: null
    };
    state.users.push(newUser);
    state.activeUserId = newUser.id;
    logAudit('USER_SIGNUP', 'user', newUser.id, `New user signed up: ${email}`);
    res.json({ data: { token: 'mock-dev-token', user: enrichUser(newUser) } });
  });
  app.post('/api/requestCodeLogin', (req, res) => res.json({ data: { sent: true, message: 'Demo mode: use code 123456.' } }));
  app.post('/api/loginWithCode', (req, res) => {
    const email = (req.body && req.body.email) || 'admin@local.test';
    const found = state.users.find(u => u.email.toLowerCase() === String(email).toLowerCase()) || state.users[0];
    state.activeUserId = found.id;
    res.json({ data: { token: 'mock-dev-token', user: enrichUser(found) } });
  });
  app.post('/api/resetPasswordByEmail', (req, res) => res.json({ data: { success: true, message: 'Password reset link simulated (mock mode).' } }));

  // Dashboard layout, live feed & agent performance
  const defaultWidgets = [
    { id: 'kpi', title: 'KPI Summary', type: 'kpi', source: 'kpis', w: 12, enabled: true },
    { id: 'trend', title: 'Volume Trend', type: 'line', source: 'trend', w: 8, enabled: true },
    { id: 'status', title: 'Tickets by Status', type: 'donut', source: 'byStatus', w: 4, enabled: true },
    { id: 'dept', title: 'By Department', type: 'bar', source: 'byDepartment', w: 6, enabled: true },
    { id: 'priority', title: 'By Priority', type: 'bar', source: 'byPriority', w: 6, enabled: true },
    { id: 'agents', title: 'Agent Workload', type: 'table', source: 'byAssignee', w: 6, enabled: true },
    { id: 'attention', title: 'Needs Attention Queue', type: 'tickets', source: 'needsAttention', w: 6, enabled: true },
    { id: 'csat', title: 'CSAT & NPS Gauges', type: 'csat', source: 'csat', w: 6, enabled: false },
    { id: 'reopen', title: 'Re-open Policy & Stats', type: 'reopen', source: 'reopen', w: 6, enabled: false },
    { id: 'feed', title: 'Live Activity Feed', type: 'feed', source: 'liveFeed', w: 6, enabled: false }
  ];
  const defaultOverview = {
    showAlerts: true,
    period: 'weekly',
    dataMode: 'live',
    kpis: ['total', 'open', 'resolved', 'avgTime', 'overdue', 'agents'],
    sections: { trends: true, status: true, sla: true, backlog: true, category: true }
  };
  state.dashboardLayout = state.dashboardLayout || {
    widgets: defaultWidgets.map(w => ({ ...w })),
    overview: JSON.parse(JSON.stringify(defaultOverview))
  };
  app.post('/api/getDashboardLayout', (req, res) => res.json({ data: state.dashboardLayout }));
  app.post('/api/saveDashboardLayout', (req, res) => {
    const b = req.body || {};
    const w = Array.isArray(b.widgets) ? b.widgets : state.dashboardLayout.widgets;
    const ov = b.overview && typeof b.overview === 'object' ? Object.assign({}, defaultOverview, b.overview) : (state.dashboardLayout.overview || defaultOverview);
    state.dashboardLayout = { widgets: w, overview: ov };
    res.json({ data: state.dashboardLayout });
  });
  app.post('/api/availableWidgets', (req, res) => res.json({ data: { widgets: defaultWidgets, overviewDefaults: defaultOverview } }));
  app.post('/api/resetDashboardLayout', (req, res) => {
    state.dashboardLayout = {
      widgets: defaultWidgets.map(w => ({ ...w })),
      overview: JSON.parse(JSON.stringify(defaultOverview))
    };
    res.json({ data: state.dashboardLayout });
  });
  app.post('/api/getLiveFeed', (req, res) => {
    const feed = state.auditLogs.slice(0, 12).map(a => ({
      id: a.id, user: a.userName || 'System', action: a.action,
      text: a.details || a.action, ts: a.createdTs, time: new Date(a.createdTs || Date.now()).toLocaleTimeString()
    }));
    res.json({ data: { feed } });
  });
  app.post('/api/agentPerformance', (req, res) => {
    const agents = state.users.filter(u => u.role !== 'user' && u.role !== 'customer').map(u => {
      const assigned = state.tickets.filter(t => t.assigneeId === u.id);
      const resolved = assigned.filter(t => t.status === 'Resolved' || t.status === 'Closed');
      return {
        id: u.id, name: u.name, role: u.role, department: u.departmentId || 'IT Support',
        open: assigned.length - resolved.length, resolved: resolved.length,
        avgHrs: resolved.length ? 3.2 : 0, csat: 4.8
      };
    });
    res.json({ data: { agents } });
  });

  // Bulk actions
  app.post('/api/bulkAssign', (req, res) => {
    const { ids = [], assigneeId } = req.body || {};
    const assignee = state.users.find(u => u.id === assigneeId);
    let updated = 0;
    ids.forEach(id => {
      const t = state.tickets.find(x => x.id === id);
      if (t) {
        t.assigneeId = assignee ? assignee.id : null;
        t.assigneeName = assignee ? assignee.name : '';
        t.updatedTs = Date.now();
        updated++;
      }
    });
    logAudit('BULK_ASSIGN', 'ticket', '', `Assigned ${updated} ticket(s)`);
    res.json({ data: { success: true, updated } });
  });
  app.post('/api/bulkStatus', (req, res) => {
    const { ids = [], status } = req.body || {};
    let updated = 0;
    ids.forEach(id => {
      const t = state.tickets.find(x => x.id === id);
      if (t && status) {
        t.status = status;
        t.updatedTs = Date.now();
        if (status === 'Resolved' || status === 'Closed') t.resolvedTs = Date.now();
        updated++;
      }
    });
    logAudit('BULK_STATUS', 'ticket', '', `Updated ${updated} ticket(s) to ${status}`);
    res.json({ data: { success: true, updated } });
  });

  // Edit locks
  state.locks = state.locks || {};
  app.post('/api/acquireLock', (req, res) => {
    const id = req.body && req.body.id;
    const u = currentUser();
    const lock = { userId: u.id, userName: u.name, at: Date.now() };
    if (id) state.locks[id] = lock;
    res.json({ data: { ok: true, lock } });
  });
  app.post('/api/heartbeat', (req, res) => {
    const id = req.body && req.body.id;
    if (id && state.locks[id]) state.locks[id].at = Date.now();
    res.json({ data: { ok: true } });
  });
  app.post('/api/releaseLockCall', (req, res) => {
    const id = req.body && req.body.id;
    if (id && state.locks[id]) delete state.locks[id];
    res.json({ data: { ok: true } });
  });
  app.post('/api/takeOverLock', (req, res) => {
    const id = req.body && req.body.id;
    const u = currentUser();
    const lock = { userId: u.id, userName: u.name, at: Date.now() };
    if (id) state.locks[id] = lock;
    res.json({ data: { ok: true, lock } });
  });

  // Ticket detail actions
  app.post('/api/renderSavedReply', (req, res) => {
    const { replyId, ticketId } = req.body || {};
    const sr = state.savedReplies.find(r => r.id === replyId);
    const t = state.tickets.find(x => x.id === ticketId) || {};
    let body = sr ? sr.body : '';
    body = body
      .replace(/\{\{ticket\.id\}\}/g, t.id || '')
      .replace(/\{\{ticket\.subject\}\}/g, t.subject || '')
      .replace(/\{\{ticket\.status\}\}/g, t.status || '')
      .replace(/\{\{user\.name\}\}/g, t.requesterName || 'Customer')
      .replace(/\{\{agent\.name\}\}/g, currentUser().name || 'Support');
    res.json({ data: { body } });
  });
  app.post('/api/uploadAttachments', (req, res) => {
    const { ticketId, files = [] } = req.body || {};
    const u = currentUser();
    const created = (Array.isArray(files) ? files : []).map(f => {
      const att = {
        id: 'ATT-' + Math.floor(100000 + Math.random() * 900000),
        ticketId, fileName: f.name || 'attachment.bin',
        mimeType: f.type || 'application/octet-stream',
        sizeLabel: f.size ? Math.round(f.size / 1024) + ' KB' : '—',
        isImage: /^image\//.test(f.type || ''),
        url: '#', uploadedBy: u.name, createdAt: new Date().toLocaleString()
      };
      state.attachments.push(att);
      return att;
    });
    res.json({ data: { success: true, items: created } });
  });
  app.post('/api/deleteComment', (req, res) => {
    const id = req.body && req.body.id;
    state.comments = state.comments.filter(c => c.id !== id);
    res.json({ data: { success: true } });
  });
  app.post('/api/deleteAttachment', (req, res) => {
    const id = req.body && req.body.id;
    state.attachments = state.attachments.filter(a => a.id !== id);
    res.json({ data: { success: true } });
  });
  app.post('/api/findMergeCandidates', (req, res) => {
    const id = req.body && req.body.id;
    const items = state.tickets.filter(t => t.id !== id).slice(0, 5).map(t => ({
      id: t.id, subject: t.subject, status: t.status, requesterName: t.requesterName
    }));
    res.json({ data: { items } });
  });
  app.post('/api/mergeTickets', (req, res) => {
    const { targetId, sourceIds = [] } = req.body || {};
    sourceIds.forEach(sid => {
      const s = state.tickets.find(x => x.id === sid);
      if (s && s.id !== targetId) { s.status = 'Closed'; s.mergedInto = targetId; }
    });
    logAudit('MERGE_TICKETS', 'ticket', targetId || '', `Merged ${sourceIds.length} ticket(s)`);
    res.json({ data: { success: true } });
  });
  app.post('/api/linkTicket', (req, res) => {
    const { sourceId, targetId, type = 'relates_to' } = req.body || {};
    if (sourceId && targetId && sourceId !== targetId) {
      state.links.push({ sourceTicketId: sourceId, targetTicketId: targetId, type });
    }
    res.json({ data: { success: true } });
  });
  app.post('/api/unlinkTicket', (req, res) => {
    const { sourceId, targetId } = req.body || {};
    state.links = state.links.filter(l => !(
      (l.sourceTicketId === sourceId && l.targetTicketId === targetId) ||
      (l.sourceTicketId === targetId && l.targetTicketId === sourceId)
    ));
    res.json({ data: { success: true } });
  });
  app.post('/api/sendCsatNow', (req, res) => {
    res.json({ data: { success: true, message: 'CSAT survey link simulated (mock mode).' } });
  });

  // Smart triage & NL query helpers
  app.post('/api/predictForText', (req, res) => {
    const txt = String((req.body && (req.body.text || req.body.subject)) || '').toLowerCase();
    let priority = 'Medium', department = 'IT Support';
    if (/down|outage|urgent|critical|crash|blocked|vpn/.test(txt)) priority = 'P1 - Very Urgent';
    else if (/slow|error|fail|bug|broken/.test(txt)) priority = 'High';
    if (/invoice|bill|payment|refund|charge/.test(txt)) department = 'Billing & Accounts';
    else if (/leave|salary|hr|onboard|policy/.test(txt)) department = 'HR';
    else if (/sync|api|sheet|server|deploy|code/.test(txt)) department = 'Technical Support';
    res.json({ data: { priority, department, confidence: 0.82 } });
  });
  app.post('/api/nlQuery', (req, res) => {
    const q = String((req.body && req.body.query) || '').toLowerCase();
    const matches = state.tickets.filter(t => !q || `${t.id} ${t.subject} ${t.status} ${t.priority} ${t.department}`.toLowerCase().includes(q.split(/\s+/)[0] || ''));
    const stats = ticketStats();
    res.json({
      data: {
        answer: `Found ${matches.length} matching ticket(s) out of ${stats.total} total (${stats.unresolved} open, ${stats.resolved} resolved).`,
        rows: matches.slice(0, 8).map(t => ({ id: t.id, subject: t.subject, status: t.status, priority: t.priority, assignee: t.assigneeName }))
      }
    });
  });
};
