CREATE TABLE IF NOT EXISTS school_images (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    photo_url VARCHAR(500),
    contact VARCHAR(20) NOT NULL,
    class VARCHAR(50) NOT NULL,
    roll_number VARCHAR(50) UNIQUE NOT NULL,
    parent_name VARCHAR(200),
    address TEXT,
    date_of_birth DATE,
    admission_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS teachers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    photo_url VARCHAR(500),
    contact VARCHAR(20) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    qualification VARCHAR(200),
    experience_years INTEGER DEFAULT 0,
    joining_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS report_cards (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    term VARCHAR(50) NOT NULL,
    academic_year VARCHAR(20) NOT NULL,
    subjects JSONB NOT NULL,
    total_marks INTEGER,
    percentage DECIMAL(5,2),
    grade VARCHAR(5),
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sms_logs (
    id SERIAL PRIMARY KEY,
    teacher_id INTEGER REFERENCES teachers(id),
    student_id INTEGER REFERENCES students(id),
    message TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'sent'
);

-- Seed data
INSERT INTO school_images (title, image_url) VALUES
('School Building', '/uploads/school1.jpg'),
('Library', '/uploads/school2.jpg'),
('Playground', '/uploads/school3.jpg');

INSERT INTO teachers (name, contact, subject, qualification, experience_years) VALUES
('Dr. Rajesh Kumar', '9876543210', 'Mathematics', 'Ph.D. Mathematics', 15),
('Mrs. Priya Sharma', '9876543211', 'English', 'M.A. English', 10),
('Mr. Amit Patel', '9876543212', 'Science', 'M.Sc. Physics', 8),
('Ms. Sneha Gupta', '9876543213', 'History', 'M.A. History', 5),
('Mr. Vikram Singh', '9876543214', 'Computer Science', 'M.Tech CS', 12);

INSERT INTO students (name, contact, class, roll_number, parent_name, date_of_birth) VALUES
('Aarav Mehta', '9123456780', '10th', 'STU001', 'Mr. Rahul Mehta', '2010-03-15'),
('Ishita Reddy', '9123456781', '10th', 'STU002', 'Mr. Venkat Reddy', '2010-06-22'),
('Rohan Joshi', '9123456782', '9th', 'STU003', 'Mr. Anil Joshi', '2011-01-10'),
('Ananya Iyer', '9123456783', '9th', 'STU004', 'Mr. Suresh Iyer', '2011-08-05'),
('Karthik Nair', '9123456784', '8th', 'STU005', 'Mr. Deepak Nair', '2012-11-30');
