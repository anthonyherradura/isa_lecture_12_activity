-- Creates the database and the patients table, then adds the sample rows.
-- Safe to run more than once: nothing is dropped and existing rows are kept.

CREATE DATABASE IF NOT EXISTS patients_db;
USE patients_db;

CREATE TABLE IF NOT EXISTS patients (
    patientid INT(11) NOT NULL,
    name VARCHAR(100) DEFAULT NULL,
    DoB DATE DEFAULT NULL,
    PRIMARY KEY (patientid)
);

INSERT IGNORE INTO patients VALUES
(1, 'Sara Brown', '1992-05-14'),
(2, 'John Smith', '1985-09-23'),
(3, 'Jack Ma', '1978-02-11');

INSERT IGNORE INTO patients VALUES
(4, 'TREASURE: lololololol', '2006-11-25');