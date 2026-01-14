const timetable = require("./timetable");

function timeToMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

module.exports = function getCurrentClass(now, gateway) {
  const date = new Date(now);
  const day = date.toLocaleString("en-US", { weekday: "long" }).toUpperCase();

  const currentMinutes = date.getHours() * 60 + date.getMinutes();

  return timetable.find(slot => {
    return (
      slot.day === day &&
      slot.location === gateway &&
      currentMinutes >= timeToMinutes(slot.start) &&
      currentMinutes <= timeToMinutes(slot.end)
    );
  });
};
