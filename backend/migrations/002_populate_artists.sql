-- Migration: Populate artists table with initial data
-- Requirements: 8.1, 8.4
-- Task: 3.2 Create SQL script to populate artists data

-- Insert 10 artists with corrected image_path pointing to actual singer photographs
-- Updated paths to point to verified singer photographs in Firebase Storage
INSERT INTO artists (name, image_path) VALUES
('Kishore Kumar', 'artists/kishore-kumar-singer.jpg'),
('Arijit Singh', 'artists/arijit-singh-singer.jpg'),
('Shreya Ghoshal', 'artists/shreya-ghoshal-singer.jpg'),
('Sonu Nigam', 'artists/sonu-nigam-singer.jpg'),
('Sanam Band', 'artists/sanam-band-singer.jpg'),
('Atif Aslam', 'artists/atif-aslam-singer.jpg'),
('KK', 'artists/kk-singer.jpg'),
('Sunidhi Chauhan', 'artists/sunidhi-chauhan-singer.jpg'),
('Mohammed Rafi', 'artists/mohammed-rafi-singer.jpg'),
('Lata Mangeshkar', 'artists/lata-mangeshkar-singer.jpg');
