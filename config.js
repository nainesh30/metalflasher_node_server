module.exports = {
  MQTT_TOPIC: "ble/scan",

//   ATTENDANCE_THRESHOLD_MS: 2 * 60 * 1000, // 2 minutes
  ATTENDANCE_THRESHOLD_MS: 3 * 1000, // 2 minutes
  LOCATION_TIMEOUT_MS: 6 * 1000,         // inactive after 30 sec
  RSSI_THRESHOLD: -75,

  CLEANUP_INTERVAL_MS: 10 * 1000
};
