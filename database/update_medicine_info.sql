-- Update MEDICINE table to include Description and Symptoms
USE pharmacy_db;

ALTER TABLE MEDICINE ADD COLUMN Description TEXT AFTER Category;
ALTER TABLE MEDICINE ADD COLUMN Symptoms VARCHAR(255) AFTER Description;

-- Update sample data with descriptions and symptoms
UPDATE MEDICINE SET 
    Description = 'Paracetamol (acetaminophen) is a pain reliever and a fever reducer.',
    Symptoms = 'Fever, Pain, Headache, Cold'
WHERE Name LIKE 'Paracetamol%';

UPDATE MEDICINE SET 
    Description = 'Amoxicillin is a penicillin antibiotic that fights bacteria in your body.',
    Symptoms = 'Bacterial Infection, Sore Throat, Ear Infection'
WHERE Name LIKE 'Amoxicillin%';

UPDATE MEDICINE SET 
    Description = 'Cetirizine is an antihistamine that reduces the natural chemical histamine in the body.',
    Symptoms = 'Allergy, Sneezing, Itching, Watery Eyes'
WHERE Name LIKE 'Cetirizine%';

UPDATE MEDICINE SET 
    Description = 'Omeprazole is a proton pump inhibitor that decreases the amount of acid produced in the stomach.',
    Symptoms = 'Acid Reflux, Heartburn, Stomach Ulcer'
WHERE Name LIKE 'Omeprazole%';

UPDATE MEDICINE SET 
    Description = 'Metformin is an oral diabetes medicine that helps control blood sugar levels.',
    Symptoms = 'Diabetes, High Blood Sugar'
WHERE Name LIKE 'Metformin%';

UPDATE MEDICINE SET 
    Description = 'Atorvastatin is in a group of drugs called HMG CoA reductase inhibitors, or "statins."',
    Symptoms = 'High Cholesterol, Heart Disease Prevention'
WHERE Name LIKE 'Atorvastatin%';

UPDATE MEDICINE SET 
    Description = 'Azithromycin is an antibiotic that fights bacteria.',
    Symptoms = 'Bacterial Infection, Pneumonia, Bronchitis'
WHERE Name LIKE 'Azithromycin%';

UPDATE MEDICINE SET 
    Description = 'Ibuprofen is a nonsteroidal anti-inflammatory drug (NSAID).',
    Symptoms = 'Pain, Inflammation, Fever, Arthritis'
WHERE Name LIKE 'Ibuprofen%';
