// studentsMap.js

// minor → student_id mapping
const studentsMap = {
  "5152": "1017", // arya
  "42837": "1011", // ninu
  "1234": "1013" // arwan
};

module.exports = function getStudentId(minor) {
  return studentsMap[minor] || null;
};
