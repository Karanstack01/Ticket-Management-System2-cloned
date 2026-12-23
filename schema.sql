CREATE DATABASE IF NOT EXISTS ticketsystem;
USE ticketsystem;

-- Organizations (Multi-Tenancy)
CREATE TABLE IF NOT EXISTS organizations (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(100),
    domain VARCHAR(100),
    customDomain VARCHAR(150),
    logo TEXT,
    plan VARCHAR(50) DEFAULT 'Enterprise',
    planTier VARCHAR(50) DEFAULT 'Enterprise',
    batch VARCHAR(50) DEFAULT 'Core',
    maxUsers INT DEFAULT 50,
    expiryDate VARCHAR(32),
    salesPerson VARCHAR(100),
    contactEmail VARCHAR(150),
    ownerUserId VARCHAR(50),
    status VARCHAR(30) DEFAULT 'Active',
    settingsJson TEXT,
    createdTs BIGINT
);

-- Organization Invitations
CREATE TABLE IF NOT EXISTS organization_invites (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50),
    email VARCHAR(150) NOT NULL,
    role VARCHAR(50) DEFAULT 'agent',
    token VARCHAR(100) UNIQUE,
    status VARCHAR(30) DEFAULT 'Pending',
    createdTs BIGINT,
    expiresTs BIGINT,
    FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE
);

-- Roles and Dynamic Permissions
CREATE TABLE IF NOT EXISTS roles_permissions (
    roleId VARCHAR(50) PRIMARY KEY,
    roleName VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    permissionsJson TEXT
);

-- Departments / Teams
CREATE TABLE IF NOT EXISTS departments (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    name VARCHAR(100) NOT NULL,
    description TEXT,
    slaFirstResponseHrs INT DEFAULT 4,
    slaResolutionHrs INT DEFAULT 24,
    agentsJson TEXT
);

-- Users
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    role VARCHAR(50) DEFAULT 'user',
    isProtected TINYINT(1) DEFAULT 0,
    assignedAdminBy VARCHAR(50),
    phone VARCHAR(50),
    jobTitle VARCHAR(100),
    departmentId VARCHAR(50),
    status VARCHAR(30) DEFAULT 'Active',
    avatar TEXT,
    permissionsJson TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tickets
CREATE TABLE IF NOT EXISTS tickets (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    subject VARCHAR(255) NOT NULL,
    description TEXT,
    requesterId VARCHAR(50),
    requesterName VARCHAR(100),
    assigneeId VARCHAR(50),
    assigneeName VARCHAR(100),
    status VARCHAR(50) DEFAULT 'New',
    priority VARCHAR(50) DEFAULT 'Low',
    department VARCHAR(100),
    category VARCHAR(100),
    type VARCHAR(50) DEFAULT 'Incident',
    tags VARCHAR(255),
    channel VARCHAR(50) DEFAULT 'Portal',
    slaFirstResponseTs BIGINT,
    slaResolutionTs BIGINT,
    slaStatus VARCHAR(50) DEFAULT 'Within SLA',
    customFieldsJson TEXT,
    createdTs BIGINT,
    updatedTs BIGINT,
    FOREIGN KEY (requesterId) REFERENCES users(id)
);

-- Ticket Comments / Conversation
CREATE TABLE IF NOT EXISTS comments (
    id VARCHAR(50) PRIMARY KEY,
    ticketId VARCHAR(50),
    authorId VARCHAR(50),
    authorName VARCHAR(100),
    body TEXT,
    type VARCHAR(20) DEFAULT 'public',
    mentionsJson TEXT,
    createdTs BIGINT,
    FOREIGN KEY (ticketId) REFERENCES tickets(id) ON DELETE CASCADE
);

-- Attachments
CREATE TABLE IF NOT EXISTS attachments (
    id VARCHAR(50) PRIMARY KEY,
    ticketId VARCHAR(50),
    fileName VARCHAR(255),
    mimeType VARCHAR(100),
    url TEXT,
    createdTs BIGINT,
    FOREIGN KEY (ticketId) REFERENCES tickets(id) ON DELETE CASCADE
);

-- Saved Replies (Canned Responses)
CREATE TABLE IF NOT EXISTS saved_replies (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    title VARCHAR(150) NOT NULL,
    body TEXT NOT NULL,
    category VARCHAR(100) DEFAULT 'General',
    isActive TINYINT(1) DEFAULT 1,
    createdTs BIGINT
);

-- Reply Templates
CREATE TABLE IF NOT EXISTS templates (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    name VARCHAR(150) NOT NULL,
    body TEXT NOT NULL,
    category VARCHAR(100) DEFAULT 'General',
    createdTs BIGINT
);

-- Knowledge Base Articles
CREATE TABLE IF NOT EXISTS kb_articles (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    title VARCHAR(255) NOT NULL,
    content TEXT,
    category VARCHAR(100) DEFAULT 'General',
    authorName VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Published',
    views INT DEFAULT 0,
    helpfulCount INT DEFAULT 0,
    notHelpfulCount INT DEFAULT 0,
    createdTs BIGINT,
    updatedTs BIGINT
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    userId VARCHAR(50),
    userName VARCHAR(100),
    action VARCHAR(100) NOT NULL,
    entityType VARCHAR(50),
    entityId VARCHAR(50),
    details TEXT,
    ipAddress VARCHAR(50),
    createdTs BIGINT
);

-- Customer Satisfaction (CSAT)
CREATE TABLE IF NOT EXISTS csat_ratings (
    id VARCHAR(50) PRIMARY KEY,
    ticketId VARCHAR(50),
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    rating INT NOT NULL,
    feedback TEXT,
    requesterEmail VARCHAR(100),
    createdTs BIGINT
);

-- Automation Rules
CREATE TABLE IF NOT EXISTS automation_rules (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    name VARCHAR(150) NOT NULL,
    eventType VARCHAR(100) NOT NULL,
    conditionsJson TEXT,
    actionsJson TEXT,
    isActive TINYINT(1) DEFAULT 1,
    createdTs BIGINT
);
