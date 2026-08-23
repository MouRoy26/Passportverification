-- =====================================================================
-- Passport Automation System - Database Schema (Data Tier)
-- MySQL 8.x
-- =====================================================================

DROP DATABASE IF EXISTS passport_automation;
CREATE DATABASE passport_automation;
USE passport_automation;

-- ---------------------------------------------------------------------
-- Applicants (citizens applying for a passport)
-- ---------------------------------------------------------------------
CREATE TABLE applicants (
    applicant_id     INT AUTO_INCREMENT PRIMARY KEY,
    full_name        VARCHAR(100) NOT NULL,
    email            VARCHAR(100) NOT NULL UNIQUE,
    password_hash    VARCHAR(255) NOT NULL,
    phone            VARCHAR(15)  NOT NULL,
    date_of_birth    DATE NOT NULL,
    gender           ENUM('Male','Female','Other') NOT NULL,
    address           VARCHAR(255) NOT NULL,
    city             VARCHAR(50)  NOT NULL,
    state            VARCHAR(50)  NOT NULL,
    pincode          VARCHAR(10)  NOT NULL,
    aadhaar_number   VARCHAR(20)  NOT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- Admin / Passport Officers (staff who process applications)
-- ---------------------------------------------------------------------
CREATE TABLE admins (
    admin_id       INT AUTO_INCREMENT PRIMARY KEY,
    full_name      VARCHAR(100) NOT NULL,
    email          VARCHAR(100) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,
    role           ENUM('officer','police_verifier','super_admin') DEFAULT 'officer',
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- Passport Applications
-- ---------------------------------------------------------------------
CREATE TABLE applications (
    application_id    INT AUTO_INCREMENT PRIMARY KEY,
    applicant_id       INT NOT NULL,
    application_type  ENUM('Fresh','Reissue','Tatkal') DEFAULT 'Fresh',
    passport_type     ENUM('Normal','Diplomatic','Official') DEFAULT 'Normal',
    status            ENUM(
                          'Submitted',
                          'Under Review',
                          'Appointment Scheduled',
                          'Police Verification Pending',
                          'Police Verification Cleared',
                          'Approved',
                          'Rejected',
                          'Passport Issued'
                        ) DEFAULT 'Submitted',
    remarks           VARCHAR(255) DEFAULT NULL,
    submitted_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(applicant_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------
-- Appointments (for document verification at a passport office)
-- ---------------------------------------------------------------------
CREATE TABLE appointments (
    appointment_id     INT AUTO_INCREMENT PRIMARY KEY,
    application_id     INT NOT NULL,
    appointment_date   DATE NOT NULL,
    appointment_time   TIME NOT NULL,
    office_location    VARCHAR(100) NOT NULL,
    status             ENUM('Scheduled','Completed','Missed','Cancelled') DEFAULT 'Scheduled',
    created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(application_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------
-- Police Verification records
-- ---------------------------------------------------------------------
CREATE TABLE police_verifications (
    verification_id    INT AUTO_INCREMENT PRIMARY KEY,
    application_id     INT NOT NULL,
    verifying_officer_id INT,
    verification_status ENUM('Pending','Cleared','Rejected') DEFAULT 'Pending',
    remarks             VARCHAR(255),
    verified_at         TIMESTAMP NULL,
    FOREIGN KEY (application_id) REFERENCES applications(application_id) ON DELETE CASCADE,
    FOREIGN KEY (verifying_officer_id) REFERENCES admins(admin_id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------------
-- Issued Passports
-- ---------------------------------------------------------------------
CREATE TABLE passports (
    passport_id        INT AUTO_INCREMENT PRIMARY KEY,
    application_id      INT NOT NULL UNIQUE,
    passport_number     VARCHAR(20) NOT NULL UNIQUE,
    issue_date          DATE NOT NULL,
    expiry_date         DATE NOT NULL,
    issuing_authority   VARCHAR(100) DEFAULT 'Regional Passport Office',
    FOREIGN KEY (application_id) REFERENCES applications(application_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------
-- Seed data: default admin account
-- NOTE: password_hash here is a placeholder. Run the backend helper
-- script "node utils/seedAdmin.js" (included in the backend) once,
-- after `npm install`, to insert a real bcrypt hash for password
-- "Admin@123" automatically. Do not log in with the placeholder value.
-- ---------------------------------------------------------------------
-- (Row intentionally left to be inserted by utils/seedAdmin.js)

-- Helpful indexes
CREATE INDEX idx_applications_applicant ON applications(applicant_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_appointments_application ON appointments(application_id);
