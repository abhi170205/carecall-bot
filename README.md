\# CareCall WhatsApp Bot Prototype



\## Project Overview



CareCall Bot is a WhatsApp-based healthcare assistant prototype designed to connect patients with medical information through WhatsApp.



Current implementation demonstrates:



\- WhatsApp integration using Twilio Sandbox

\- Node.js webhook handling

\- Message processing

\- Command-based responses

\- Initial database schema design



This prototype serves as the foundation for future database, authentication, and speech-to-text integration.



\---



\# Current Architecture



Patient WhatsApp

↓

Twilio WhatsApp Sandbox

↓

Node.js Webhook

↓

Response Generation

↓

WhatsApp Reply



\---



\# Technologies Used



\## Backend



\- Node.js

\- Express.js



\## WhatsApp Integration



\- Twilio WhatsApp Sandbox



\## Local Testing



\- ngrok



\## Planned Database



\- PostgreSQL

\- Supabase (Cloud PostgreSQL)



\## Planned Speech-to-Text



\- Deepgram



\---



\# Features Implemented



\## WhatsApp Connectivity



Successfully connected personal WhatsApp account to Twilio Sandbox.



Example:



Patient:

hello



Bot:

Hello! WhatsApp Integration Successful.



\---



\## Webhook Processing



Incoming WhatsApp messages are received through Twilio and processed by a Node.js webhook endpoint.



Endpoint:



POST /whatsapp



\---



\## Command Processing Prototype



Currently supported commands:



\- hello

\- prescription

\- appointment

\- followup



Example:



Patient:

prescription



Bot:

Prescription Details

Doctor: Dr Sharma

Medicine: Paracetamol 500mg



\---



\# Current Limitations



This is a prototype implementation.



Responses are currently:



\- Hardcoded

\- Not connected to a database

\- Not connected to dashboard APIs

\- Not using authentication

\- Not using speech-to-text



Purpose of current version:



Validate complete WhatsApp communication workflow before integrating backend systems.



\---



\# Planned Database Design



Main Entities:



\- Patient

\- Doctor

\- Appointment

\- Consultation

\- Prescription

\- FollowUp

\- MessageLog

\- BotSession



Future database flow:



WhatsApp

↓

Bot

↓

PostgreSQL / Supabase

↓

Medical Records

↓

WhatsApp Reply



\---



\# Planned Authentication



Doctor Dashboard Login



Doctor

↓

Login

↓

JWT Access Token

↓

Dashboard APIs

↓

Database



Purpose:



\- Secure dashboard access

\- Role-based permissions

\- Doctor/Admin authentication



\---



\# Planned Speech-to-Text



Voice Note

↓

Twilio Media

↓

Deepgram

↓

Transcript

↓

Bot Processing

↓

Database Query

↓

WhatsApp Reply



Purpose:



Allow patients to send voice messages instead of text.



\---



\# Planned Dashboard Integration



Patient Side:



WhatsApp → Bot



Doctor Side:



Dashboard → Database



Both interfaces will access the same centralized database.



\---



\# Development Progress



Completed:



✔ WhatsApp Sandbox Setup



✔ Twilio Integration



✔ Node.js Webhook



✔ ngrok Public URL



✔ Command Processing Prototype



✔ Initial ER Schema Design



✔ SQL Schema Design



In Progress:



🔄 Database Integration



🔄 Authentication Design



🔄 Dashboard Integration



🔄 Speech-to-Text Integration



Pending Clarifications:



\- Dashboard API availability

\- Existing database availability

\- Production WhatsApp Business Account availability



\---



\# Running The Project



Install dependencies:



npm install



Start server:



node app.js



Start ngrok:



ngrok http 3000



Configure Twilio Sandbox webhook URL:



https://your-ngrok-url.ngrok-free.app/whatsapp



\---



\# Future Enhancements



\- PostgreSQL Integration

\- Supabase Cloud Hosting

\- Deepgram Speech-to-Text

\- JWT Authentication

\- Dashboard Synchronization

\- Patient Medical History Retrieval

\- Appointment Management

\- Prescription Retrieval

\- Follow-Up Management



\---



\# Author



CareCall Bot Prototype



Prepared for internal project evaluation and architecture validation.

