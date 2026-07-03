CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role_id UUID REFERENCES roles(id),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    address TEXT,
    teams_webhook_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE user_sites (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    site_id UUID REFERENCES sites(id) ON DELETE CASCADE,
    role_on_site VARCHAR(80) DEFAULT 'Gestionnaire',
    created_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (user_id, site_id)
);

CREATE TABLE IF NOT EXISTS buildings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    site_id UUID REFERENCES sites(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL
);

CREATE TABLE IF NOT EXISTS levels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID REFERENCES buildings(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    plan_url TEXT,
    plan_width INTEGER,
    plan_height INTEGER
);

CREATE TABLE IF NOT EXISTS zones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    level_id UUID REFERENCES levels(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    polygon_json JSONB,
    status VARCHAR(50) DEFAULT 'Conforme',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_objects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    zone_id UUID REFERENCES zones(id),
    level_id UUID REFERENCES levels(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    type VARCHAR(80) NOT NULL,
    status VARCHAR(50) DEFAULT 'À vérifier',
    x FLOAT,
    y FLOAT,
    responsible_id UUID REFERENCES users(id),
    last_check_at TIMESTAMP,
    comments TEXT,
    qr_code_slug VARCHAR(120) UNIQUE NOT NULL,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS anomalies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    object_id UUID REFERENCES site_objects(id) ON DELETE SET NULL,
    level_id UUID REFERENCES levels(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),
    assigned_to UUID REFERENCES users(id),
    title VARCHAR(150) NOT NULL,
    description TEXT,
    severity VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'Ouverte',
    x FLOAT,
    y FLOAT,
    due_at TIMESTAMP,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    resolved_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    file_url TEXT NOT NULL,
    file_type VARCHAR(100),
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS object_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    object_id UUID REFERENCES site_objects(id) ON DELETE CASCADE,
    old_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    anomaly_id UUID REFERENCES anomalies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    site_id UUID REFERENCES sites(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    company VARCHAR(150),
    delivery_date DATE NOT NULL,
    delivery_time TIME,
    unloading_zone VARCHAR(150),
    status VARCHAR(50) DEFAULT 'Prévue',
    comments TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    entity_type VARCHAR(80),
    entity_id UUID,
    action VARCHAR(100),
    old_value JSONB,
    new_value JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notification_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id UUID NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    dedupe_key VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notification_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES notification_events(id) ON DELETE CASCADE,
    channel VARCHAR(50) NOT NULL,
    recipient VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL,
    error_detail TEXT,
    sent_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inspection_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    object_type VARCHAR(80) NOT NULL,
    schema_json JSONB NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inspections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    object_id UUID REFERENCES site_objects(id) ON DELETE CASCADE,
    template_id UUID REFERENCES inspection_templates(id),
    checklist_data JSONB NOT NULL,
    result_status VARCHAR(50) DEFAULT 'PENDING',
    signature_url TEXT,
    inspected_by UUID REFERENCES users(id),
    inspected_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO roles (name) VALUES ('Admin'), ('Gestionnaire'), ('Intervenant'), ('Lecteur')
ON CONFLICT (name) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_objects_level_id ON site_objects(level_id);
CREATE INDEX IF NOT EXISTS idx_anomalies_level_id ON anomalies(level_id);
CREATE INDEX IF NOT EXISTS idx_anomalies_status ON anomalies(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_site_date ON deliveries(site_id, delivery_date);
CREATE INDEX IF NOT EXISTS idx_site_objects_name_trgm ON site_objects USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_anomalies_title_trgm ON anomalies USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_anomalies_description_trgm ON anomalies USING gin (description gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_deliveries_title_trgm ON deliveries USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_site_objects_tags ON site_objects USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_anomalies_tags ON anomalies USING gin(tags);


INSERT INTO users (role_id, full_name, email, password_hash)
SELECT
    roles.id,
    'Alioune GUEYE',
    'admin@sitemanager.local',
    '$2b$12$KIXN0D2C7ATixUHFqQxJ9Otdp9qy8iV8lDyyOopnBdVWItKjOtY.6'
FROM roles
WHERE roles.name = 'Admin'
ON CONFLICT (email) DO NOTHING;