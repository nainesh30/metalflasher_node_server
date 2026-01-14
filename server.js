// const client = require("./mqtt");
const db = require("./firebase");
const state = require("./state");
const config = require("./config");
const mqtt = require('mqtt');
const getStudentId = require("./studentsMap");
const getCurrentClass = require("./getCurrentClass");

const { log } = require("console");

const options = {
  username: "metal_flashers",
  password: "@Metalflashers4",
  port: 8883,
  protocol: "mqtts"
};


// const client = mqtt.connect(
//   "mqtts://7d38ab395a854168b2c481d95858c7a8.s1.eu.hivemq.cloud",
//   options
// );


const client = mqtt.connect("mqtt://10.176.68.180:1883");
console.log("hello");

client.on('connect', () => {
    console.log('Connected to MQTT broker');

    // Subscribe to topic for receiving scan requests
    client.subscribe('ble/scan', (err) => {
        if (!err) {
            console.log('Subscribed to ble/scan topic');
        }
    });
});

client.on('message', async (topic, message) => {
    if (topic === 'ble/scan') {
       try {
    const data = JSON.parse(message.toString());
    processPacket(data);
  } catch (err) {
    console.error("❌ Invalid MQTT payload");
  }
        console.log(`Received request ${message}`);

        
         }
});


function processPacket(packet) {
  const { minor, gateway_id, rssi } = packet;
  const now = Date.now();

  const studentId = getStudentId(minor);
  if (!studentId) {
    console.log(`⚠️ Unknown minor ${minor}, ignoring`);
    return;
  }

  /* ─────────────── FIRST TIME SEEN ─────────────── */
  if (!state[minor]) {
    state[minor] = {
      gateway: gateway_id,
      lastSeen: now,
      avgRSSI: rssi,

      // Location tracking
      lastLocation: gateway_id,
      lastLocationChangeTime: now,

      // Attendance tracking
      firstSeenInClass: now,
      lastAttendanceSubject: null,
      attendanceMarked: false
    };

    // Initial live location
    updateLiveLocation(studentId, minor, gateway_id, now);
    logLocation(studentId, minor, gateway_id, now);
    return;
  }

  const student = state[minor];

  /* ─────────────── COMMON UPDATES ─────────────── */
  student.lastSeen = now;
  student.avgRSSI = Math.round((student.avgRSSI + rssi) / 2);

  /* ─────────────── LOCATION CHANGE LOGIC ─────────────── */
  if (student.lastLocation !== gateway_id) {
    console.log(
      `📍 Movement detected: ${studentId} | ${student.lastLocation} → ${gateway_id}`
    );

    student.lastLocation = gateway_id;
    student.lastLocationChangeTime = now;

    updateLiveLocation(studentId, minor, gateway_id, now);
    logLocation(studentId, minor, gateway_id, now);
  }

  /* ─────────────── ATTENDANCE LOGIC ─────────────── */
  const currentClass = getCurrentClass(now, gateway_id);
  console.log(currentClass);
  
  if (!currentClass) return;

  // 🔄 Subject changed → reset attendance timer
  if (student.lastAttendanceSubject !== currentClass.subject) {
    student.firstSeenInClass = now;
    student.attendanceMarked = false;
    student.lastAttendanceSubject = currentClass.subject;

    console.log(
      `📘 Subject changed for ${studentId}: ${currentClass.subject}`
    );
  }

  // ✅ Mark attendance ONCE per subject
  if (
    !student.attendanceMarked &&
    now - student.firstSeenInClass >= config.ATTENDANCE_THRESHOLD_MS
  ) {
    markAttendance(
      studentId,
      minor,
      currentClass.subject,
      currentClass.location,
      student.firstSeenInClass,
      now
    );

    student.attendanceMarked = true;
  }
}

async function updateLiveLocation(studentId, minor, gateway, time) {
  await db.collection("live_locations")
    .doc(studentId) // 🔥 student_id as document ID
    .set({
      student_id: studentId,
      minor,
      location: gateway,
      last_seen: time
    });

  console.log(`📍 Live location updated: ${studentId} → ${gateway}`);
}

async function logLocation(studentId, minor, gateway, time) {
  await db.collection("location_logs").add({
    student_id: studentId,
    minor,
    location: gateway,
    timestamp: time
  });

  console.log(`🧾 Location logged: ${studentId} → ${gateway}`);
}


async function markAttendance(studentId, minor, subject, location, entryTime, now) {
  await db.collection("attendance_logs").add({
    student_id: studentId,
    minor,
    subject,
    location,
    entry_time: entryTime,
    exit_time: null,

    // SAFE date handling
    date: entryTime,

    status: "PRESENT",
    created_at: now
  });

  console.log(`✅ Attendance marked: ${studentId} | ${subject}`);
}
function formatDateIST(timestamp) {
  const d = new Date(Number(timestamp)); // force number
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}


// setInterval(() => {
//   const now = Date.now();

//   for (const minor in state) {
//     if (now - state[minor].lastSeen > config.LOCATION_TIMEOUT_MS) {
//         console.log('claenup hogya');
        
//       delete state[minor];
//     }
//   }
// }, config.CLEANUP_INTERVAL_MS);
