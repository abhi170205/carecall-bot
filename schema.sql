CREATE TABLE patients (
    patient_id VARCHAR(10) PRIMARY KEY,
    full_name VARCHAR(100),
    phone VARCHAR(20),
    age INT,
    gender VARCHAR(10),
    disease VARCHAR(100),
    last_visit DATE,
    next_appointment DATE,
    doctor_name VARCHAR(100)  
);
CREATE TABLE doctors (
    doctor_id VARCHAR(10) PRIMARY KEY,
    doctor_name VARCHAR(100),
    specialization VARCHAR(100),
    phone VARCHAR(15)
);

INSERT INTO doctors VALUES
('D001','Dr. Rajesh Kumar','Cardiology','9876500001'),
('D002','Dr. Priya Sharma','Diabetology','9876500002'),
('D003','Dr. Amit Verma','General Medicine','9876500003');

CREATE TABLE appointments (
    appointment_id VARCHAR(10) PRIMARY KEY,
    patient_id VARCHAR(10),
    doctor_id VARCHAR(10),
    appointment_date DATE,
    status VARCHAR(20)
);

INSERT INTO appointments VALUES
('A001','P001','D001','2026-06-28','Scheduled'),
('A002','P002','D002','2026-06-30','Scheduled'),
('A003','P003','D003','2026-07-01','Completed');

CREATE TABLE prescriptions (
    prescription_id VARCHAR(10) PRIMARY KEY,
    patient_id VARCHAR(10),
    medicine_name VARCHAR(100),
    dosage VARCHAR(50),
    instructions TEXT
);

INSERT INTO prescriptions VALUES
('PR001','P001','Aspirin','1 Tablet','After breakfast'),
('PR002','P002','Metformin','1 Tablet','After dinner'),
('PR003','P003','Paracetamol','650mg','Twice daily');

CREATE TABLE conversation_logs (
    log_id VARCHAR(10) PRIMARY KEY,
    patient_id VARCHAR(10),
    sender VARCHAR(20),
    message TEXT,
    created_at TIMESTAMP
);

INSERT INTO conversation_logs VALUES
('L001','P001','Patient','appointment','2026-06-24 10:00:00'),
('L002','P001','Bot','Your appointment is on 28-Jun-2026','2026-06-24 10:00:05'),
('L003','P002','Patient','prescription','2026-06-24 11:00:00');

CREATE TABLE voice_transcripts (
    transcript_id VARCHAR(10) PRIMARY KEY,
    patient_id VARCHAR(10),
    transcript_text TEXT,
    created_at TIMESTAMP
);

INSERT INTO voice_transcripts VALUES
('T001','P001','I have chest discomfort','2026-06-24 09:00:00'),
('T002','P002','Need my diabetes prescription','2026-06-24 09:30:00'),
('T003','P003','Book my next appointment','2026-06-24 10:00:00');