require("dotenv").config();
const axios = require("axios");
const { DeepgramClient } = require("@deepgram/sdk");
const express = require("express");
const bodyParser = require("body-parser");
const twilio = require("twilio");
const { createClient } = require("@supabase/supabase-js");

const app = express();

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);


console.log("SUPABASE_URL:", process.env.SUPABASE_URL);
console.log("KEY starts with:", process.env.SUPABASE_KEY?.slice(0, 20));

const PORT = process.env.PORT || 3000;
/* ============================================================
   HELPER FUNCTIONS
============================================================ */

function normalizePhone(from) {

  if (!from) return "";

  return from
    .replace("whatsapp:", "")
    .replace("+91", "")
    .replace(/\s/g, "")
    .trim();

}
function generateId(prefix) {
  return (
    prefix +
    Date.now().toString().slice(-6) +
    Math.floor(Math.random() * 1000)
  );
}
function detectCommand(text){

    const msg = text.toLowerCase();

    // Appointment
    if(
        msg.includes("appointment") ||
        msg.includes("meeting") ||
        msg.includes("visit") ||

        msg.includes("अपॉइंटमेंट") ||
        msg.includes("मुलाकात") ||

        msg.includes("சந்திப்பு") ||
        msg.includes("அப்பாயிண்ட்மெண்ட்") ||

        msg.includes("అపాయింట్మెంట్")
    ){
        return "appointment";
    }

    // Doctor
    if(
        msg.includes("doctor") ||

        msg.includes("डॉक्टर") ||

        msg.includes("மருத்துவர்") ||

        msg.includes("డాక్టర్")
    ){
        return "doctor";
    }

    // Prescription
    if(
        msg.includes("prescription") ||
        msg.includes("medicine") ||
        msg.includes("tablet") ||

        msg.includes("दवा") ||
        msg.includes("दवाई") ||

        msg.includes("மருந்து") ||

        msg.includes("ఔషధం")
    ){
        return "prescription";
    }

    // Profile
    if(
        msg.includes("profile") ||

        msg.includes("नाम") ||
        msg.includes("उम्र") ||

        msg.includes("பெயர்") ||

        msg.includes("పేరు")
    ){
        return "profile";
    }

    // Followup
    if(
        msg.includes("follow") ||
        msg.includes("next visit") ||

        msg.includes("फॉलो") ||

        msg.includes("பின்தொடர்") ||

        msg.includes("ఫాలో")
    ){
        return "followup";
    }

    return "unknown";
}
/* ============================================================
   CONVERSATION LOGGER
============================================================ */

async function saveConversation(patientId, sender, message) {
  try {
    await supabase
      .from("conversation_logs")
      .insert([
        {
          log_id: generateId("L"),
          patient_id: patientId,
          sender,
          message,
          created_at: new Date().toISOString()
        }
      ]);
  } catch (err) {
    console.error("Conversation Log Error:", err.message);
  }
}

/* ============================================================
   PATIENT LOOKUP
============================================================ */

async function getPatientByPhone(phone) {

  const { data, error } = await supabase
    .from("patients")
    .select("*")
    .eq("phone", phone);

  console.log("PHONE:", phone);
  console.log("DATA:", data);
  console.log("ERROR:", error);

  if (error) return null;

  return data.length ? data[0] : null;
}
/* ============================================================
   DEEPGRAM PLACEHOLDER
============================================================ */

async function transcribeVoice(mediaUrl, patientId) {

  try {

    // Download audio from Twilio
    const audioResponse = await axios.get(mediaUrl, {
      responseType: "arraybuffer",
      auth: {
        username: process.env.TWILIO_ACCOUNT_SID,
        password: process.env.TWILIO_AUTH_TOKEN
      }
    });

    // Send audio to Deepgram REST API
    const dgResponse = await axios.post(
      "https://api.deepgram.com/v1/listen?model=nova-3&detect_language=true&smart_format=true&punctuate=true",
      audioResponse.data,
      {
        headers: {
          Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`,
          "Content-Type": "audio/ogg"
        }
      }
    );

    const transcript =
      dgResponse.data.results.channels[0].alternatives[0].transcript;
    const language =
dgResponse.data.results.channels[0].detected_language;

    console.log("Transcript:", transcript);

    await supabase.from("voice_transcripts").insert([
      {
        transcript_id: generateId("T"),
        patient_id: patientId,
        transcript_text: transcript,
        created_at: new Date().toISOString()
      }
    ]);

    return {
	transcript,
	language
	};

  } catch (err) {

    console.error(
      "Deepgram Error:",
      err.response?.data || err.message
    );

    return null;
  }
}
/* ============================================================
   PATIENT AUTO UPDATE
============================================================ */

async function detectAndUpdatePatient(patient, message) {

  const lower = message.toLowerCase();

  let updates = {};

  // age 24
  let ageMatch = lower.match(/age\s+(\d+)/);

  if (ageMatch) {
    updates.age = parseInt(ageMatch[1]);
  }

  // disease diabetes
  let diseaseMatch = lower.match(/disease\s+(.+)/);

  if (diseaseMatch) {
    updates.disease = diseaseMatch[1];
  }

  // gender male
  let genderMatch = lower.match(/gender\s+(male|female|other)/);

  if (genderMatch) {
    updates.gender = genderMatch[1];
  }
    // name John Doe
  let nameMatch = message.match(/name\s+(.+)/i);

  if (nameMatch) {
    updates.full_name = nameMatch[1].trim();
  }

  if (Object.keys(updates).length === 0) {
    return;
  }

  const { error } = await supabase
    .from("patients")
    .update(updates)
    .eq("patient_id", patient.patient_id);

  if (error) {
    console.error("Patient Update Error:", error.message);
  } else {
    console.log("Patient information updated.");
  }
}

/* ============================================================
   APPOINTMENT
============================================================ */

async function getAppointment(patientId) {

  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .eq("patient_id", patientId)
    .single();

  if (error) return null;

  return data;
}

/* ============================================================
   PRESCRIPTION
============================================================ */

async function getPrescription(patientId) {

  const { data, error } = await supabase
    .from("prescriptions")
    .select("*")
    .eq("patient_id", patientId)
    .single();

  if (error) return null;

  return data;
}

/* ============================================================
   DOCTOR
============================================================ */

async function getDoctor(doctorId) {

  const { data, error } = await supabase
    .from("doctors")
    .select("*")
    .eq("doctor_id", doctorId)
    .single();

  if (error) return null;

  return data;
}

/* ============================================================
   FOLLOWUP
============================================================ */

async function getFollowup(patientId) {

  const { data, error } = await supabase
    .from("followups")
    .select("*")
    .eq("patient_id", patientId)
    .order("followup_date", { ascending: true })
    .limit(1)
    .single();

  if (error) return null;

  return data;
}

/* ============================================================
   CREATE FOLLOWUP
============================================================ */

async function createFollowup(patientId, date) {

  const { error } = await supabase
    .from("followups")
    .insert([
      {
        followup_id: generateId("F"),
        patient_id: patientId,
        followup_date: date,
        status: "Pending"
      }
    ]);

  return error;
}

/* ============================================================
   WHATSAPP WEBHOOK
============================================================ */

app.post("/whatsapp", async (req, res) => {

  const incomingMsg =
    req.body.Body?.trim() || "";

  let command =
    incomingMsg.toLowerCase();

  const from = req.body.From;

  const twiml =
    new twilio.twiml.MessagingResponse();

  try {

   const phone = normalizePhone(from);

console.log("========== DEBUG ==========");
console.log("Twilio From :", from);
console.log("Normalized :", phone);

const patient = await getPatientByPhone(phone);

console.log("Patient :", patient);
console.log("===========================");
    if (!patient) {

      twiml.message(
        "❌ Patient not registered.\nPlease contact the clinic."
      );

      return res
        .type("text/xml")
        .send(twiml.toString());
    }

    await saveConversation(
      patient.patient_id,
      "Patient",
      incomingMsg
    );
    // =====================================
// Voice Message Processing
// =====================================

if (
  req.body.NumMedia &&
  Number(req.body.NumMedia) > 0
) {

  const mediaUrl = req.body.MediaUrl0;

  const voiceResult = await transcribeVoice(
    mediaUrl,
    patient.patient_id
  );

  if (voiceResult && voiceResult.transcript) {

    console.log("Transcript:", voiceResult.transcript);

    command = detectCommand(
      voiceResult.transcript
    );

    console.log("Detected Command:", command);
  }
}
    await detectAndUpdatePatient(
      patient,
      incomingMsg
    );
        /* ============================================================
       HELP
    ============================================================ */

    if (command === "help") {

      const reply =
`🏥 CareCall Healthcare Bot

Available Commands

👤 profile
📅 appointment
💊 prescription
👨‍⚕ doctor
📆 followup
ℹ help`;

      twiml.message(reply);

      await saveConversation(
        patient.patient_id,
        "Bot",
        reply
      );
    }

    /* ============================================================
       PROFILE
    ============================================================ */

    else if (command === "profile") {

      const reply =
`👤 Patient Profile

ID : ${patient.patient_id}
Name : ${patient.full_name}
Age : ${patient.age}
Gender : ${patient.gender}
Disease : ${patient.disease}
Doctor : ${patient.doctor_name}`;

      twiml.message(reply);

      await saveConversation(
        patient.patient_id,
        "Bot",
        reply
      );
    }

    /* ============================================================
       APPOINTMENT
    ============================================================ */

else if (command === "appointment") {

  const appointment =
    await getAppointment(patient.patient_id);

  let reply;

  if (!appointment) {

    reply = "No appointment found.";

  } else {

    const doctor =
      await getDoctor(appointment.doctor_id);

    reply =
`📅 Appointment

Appointment ID : ${appointment.appointment_id}
Date : ${appointment.appointment_date}
Doctor : ${doctor ? doctor.doctor_name : appointment.doctor_id}
Status : ${appointment.status}`;
  }

  twiml.message(reply);

  await saveConversation(
    patient.patient_id,
    "Bot",
    reply
  );
}

    /* ============================================================
       PRESCRIPTION
    ============================================================ */

    else if (command === "prescription") {

      const prescription =
        await getPrescription(patient.patient_id);

      let reply;

      if (!prescription) {

        reply = "No prescription found.";

      } else {

        reply =
`💊 Prescription

Medicine : ${prescription.medicine_name}
Dosage : ${prescription.dosage}

Instructions
${prescription.instructions}`;
      }

      twiml.message(reply);

      await saveConversation(
        patient.patient_id,
        "Bot",
        reply
      );
    }

    /* ============================================================
       DOCTOR
    ============================================================ */

    else if (command === "doctor") {

      const appointment =
        await getAppointment(patient.patient_id);

      let reply;

      if (!appointment) {

        reply = "Doctor information unavailable.";

      } else {

        const doctor =
          await getDoctor(appointment.doctor_id);

        if (!doctor) {

          reply = "Doctor not found.";

        } else {

          reply =
`👨‍⚕ Doctor Details

Name : ${doctor.doctor_name}
Specialization : ${doctor.specialization}
Phone : ${doctor.phone}`;
        }
      }

      twiml.message(reply);

      await saveConversation(
        patient.patient_id,
        "Bot",
        reply
      );
    }
        /* ============================================================
       FOLLOWUP
    ============================================================ */

    else if (command === "followup") {

      const followup =
        await getFollowup(patient.patient_id);

      let reply;

      if (!followup) {

        reply = "No follow-up scheduled.";

      } else {

        reply =
`📆 Follow-up

Date : ${followup.followup_date}
Status : ${followup.status}`;
      }

      twiml.message(reply);

      await saveConversation(
        patient.patient_id,
        "Bot",
        reply
      );
    }

    /* ============================================================
       FOLLOWUP YYYY-MM-DD
    ============================================================ */

    else if (command.startsWith("followup ")) {

      const date =
        incomingMsg.split(" ")[1];

      const error =
        await createFollowup(
          patient.patient_id,
          date
        );

      let reply;

      if (error) {

        reply =
          "Unable to schedule follow-up.";

      } else {

        reply =
          `✅ Follow-up scheduled for ${date}`;
      }

      twiml.message(reply);

      await saveConversation(
        patient.patient_id,
        "Bot",
        reply
      );
    }

    /* ============================================================
       VOICE MESSAGE PLACEHOLDER
    ============================================================ */

    else if (
      req.body.NumMedia &&
      Number(req.body.NumMedia) > 0
    ) {

      const mediaUrl =
        req.body.MediaUrl0;
const voiceResult = await transcribeVoice(
  mediaUrl,
  patient.patient_id
);

const transcript =
  voiceResult?.transcript || "";

const language =
  voiceResult?.language || "en";

// IMPORTANT: don't redeclare command
command = detectCommand(transcript);

console.log("Transcript:", transcript);
console.log("Language:", language);
console.log("Detected Command:", command);


let reply;

if (transcript) {

  const command =
detectCommand(transcript);

} else {

  reply = "Unable to transcribe voice message.";

}

twiml.message(reply);

await saveConversation(
  patient.patient_id,
  "Bot",
  reply
);

// <-- MISSING BRACE
}

/* ============================================================
   UNKNOWN COMMAND
============================================================ */

else {

  const reply =
`❓ Unknown command.

Type HELP

Available Commands

👤 profile
📅 appointment
💊 prescription
👨‍⚕ Doctor
📆 followup`;

  twiml.message(reply);

  await saveConversation(
    patient.patient_id,
    "Bot",
    reply
  );
}

} catch (err) {

  console.error("Webhook Error:", err);

  twiml.message(
    "⚠ System temporarily unavailable."
  );

}

res.type("text/xml");
res.send(twiml.toString());

});
/* ============================================================
   HOME ROUTE
============================================================ */

app.get("/", (req, res) => {

  res.send("✅ CareCall WhatsApp Bot Running");

});

/* ============================================================
   SERVER
============================================================ */

app.listen(PORT, () => {

  console.log(
    `🚀 CareCall server running on port ${PORT}`
  );

});