# metalflasher_node_server

Smart ID Tag – Student Attendance & Location Tracker

An IoT-based system that automatically tracks **student attendance and indoor location** using **Bluetooth Low Energy (BLE)**. The system works without manual interaction and stores real-time data securely on **Firebase**.

Features

* Automatic attendance detection (no card swipe or biometrics)
* Real-time indoor location tracking using BLE
* Works seamlessly inside buildings (GPS-independent)
* Cloud-based real-time data storage (Firebase)
* Secure student identification using Smart ID tags

Tech Stack

 **Backend:** Node.js
 **Communication:** Bluetooth Low Energy (BLE), MQTT
**Cloud Database:** Firebase
**Hardware:** BLE Smart ID tags, BLE receivers



Installation & Setup

1. Clone the repository
git clone <your-repo-url>


2. Install dependencies
npm install


3. Firebase Setup
Create a Firebase project
Generate a **service account key**


4. Run the server
node server.js


 Security Notes

* `serviceAccountKey.json` is excluded via `.gitignore`
* Use environment variables for production deployments

How It Works

1. BLE Smart ID tag broadcasts a unique ID
2. BLE receivers detect the tag within range
3. Attendance is marked automatically
4. Student’s latest location is updated in Firebase
5. Authorized users can view real-time data via dashboard



Developed as part of an **IoT-based Smart Campus solution**.



