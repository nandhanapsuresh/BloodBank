USE bloodbank;

INSERT INTO donors (name, blood_type, city, phone) VALUES
('Alice Johnson', 'A+', 'Springfield', '555-0100'),
('Bob Smith', 'B-', 'Shelbyville', '555-0111');

INSERT INTO inventory (blood_type, units) VALUES
('A+', 10),
('A-', 5),
('B+', 8),
('B-', 3),
('O+', 12),
('O-', 4),
('AB+', 2),
('AB-', 1)
ON DUPLICATE KEY UPDATE units=VALUES(units);
