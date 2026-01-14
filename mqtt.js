const mqtt = require("mqtt");

const options = {
  username: "metal_flashers",
  password: "@Metalflashers4",
  port: 8883,
  protocol: "mqtts"
};

const client = mqtt.connect(
  "mqtts://http://7d38ab395a854168b2c481d95858c7a8.s1.eu.hivemq.cloud",
  options
);

module.exports = client;
