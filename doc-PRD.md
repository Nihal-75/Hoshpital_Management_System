📄 doc-PRD.md
Product Requirements Document
Hospital Management System (MERN Stack)
1. Product Overview
Product Name
Hospital Management System (HMS)

Technology Stack
MERN Stack

MongoDB

Express.js

React.js

Node.js

Purpose
Hospital Management System ka purpose hospital ke end-to-end operations ko ek centralized digital platform par manage karna hai, jisme patient care, staff coordination, billing, pharmacy aur lab sab cover ho.

2. Problem Statement
Manual aur semi-digital hospital systems me:

Data duplication hota hai

Patient history track karna mushkil hota hai

Billing aur inventory me errors aate hain

Departments ke beech coordination weak hoti hai

HMS in problems ko solve karta hai using:

Centralized database

Role-based access

Automated workflows

3. Goals & Objectives
Business Goals
Hospital efficiency improve karna

Patient waiting time kam karna

Revenue aur reporting accuracy badhana

Product Objectives
Secure patient data management

Real-time access to hospital records

Scalable & modular system

4. Stakeholders
Stakeholder	Responsibility
Hospital Admin	Full system control
Doctors	Diagnosis & treatment
Nurses	Patient care
Receptionist	Registration & appointments
Pharmacist	Medicine management
Lab Technician	Diagnostic tests
Patients	Hospital services
5. User Roles & Permissions
Admin
User & role management

Reports & analytics

System configuration

Doctor
View patient records

Prescribe medicines

Request lab tests

Receptionist
Patient registration

Appointment booking

Pharmacist
Medicine inventory

Prescription fulfillment

Lab Technician
Test processing

Report uploads

Patient
Appointment view

Bill access

6. Scope
In-Scope
Patient Management

Appointment Scheduling

Doctor & Staff Management

Billing & Payments

Pharmacy Management

Laboratory Management

Reports

Out-of-Scope
Telemedicine

AI diagnosis

Wearable integration

7. Functional Requirements
7.1 Authentication & Authorization
JWT-based authentication

Role-based access control

7.2 Patient Management
Register / update patient

OPD & IPD records

Medical history

7.3 Appointment Management
Book, cancel, reschedule

Doctor availability

7.4 Doctor Management
Profile & schedule

Patient assignment

7.5 Ward & Bed Management
Bed allocation

Admission & discharge

7.6 Laboratory Module
Test requests

Report uploads/downloads

7.7 Pharmacy Module
Inventory management

Stock alerts

Prescription handling

7.8 Billing & Payments
OPD/IPD billing

Invoice generation

Payment tracking

7.9 Reports & Analytics
Daily revenue

Patient statistics

Inventory usage

8. Non-Functional Requirements
Performance
<2 sec response time

Concurrent user support

Security
Encrypted passwords

Secure APIs

Usability
Responsive UI

Simple navigation

Scalability
Horizontal scaling supported

9. Assumptions & Constraints
Assumptions
Users have basic system knowledge

Stable internet connection

Constraints
Academic timeline

Limited resources

10. Success Metrics
Reduced patient waiting time

Accurate billing

System uptime ≥ 99%

11. Future Enhancements
Mobile app

Online consultation

Cloud deployment

