/*
  GridEye Serial Bridge
  ----------------------
  Reads JSON lines printed by the ESP32 over USB serial and forwards
  each one to the GridEye backend's /api/v1/sensor/add endpoint.

  SETUP:
  1. npm install (installs serialport + node-fetch, see package.json)
  2. Edit COM_PORT below to match your ESP32's port (from Device Manager)
  3. Make sure the backend is already running (npm run dev in backend/)
  4. Run: node bridge.js
*/

import { SerialPort } from "serialport";
import { ReadlineParser } from "@serialport/parser-readline";

// ---------- EDIT THESE ----------
const COM_PORT = "COM3";           // <-- change to your ESP32's COM port
const BAUD_RATE = 115200;          // must match Serial.begin() in the firmware
const BACKEND_URL = "http://localhost:8080/api/v1/sensor/add"; // matches backend PORT in .env
// ---------------------------------

const port = new SerialPort({ path: COM_PORT, baudRate: BAUD_RATE });
const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));

port.on("open", () => {
  console.log(`Serial port ${COM_PORT} opened at ${BAUD_RATE} baud.`);
});

port.on("error", (err) => {
  console.error("Serial port error:", err.message);
});

parser.on("data", async (line) => {
  const trimmed = line.trim();
  if (!trimmed.startsWith("{")) {
    // Not a JSON line (e.g. "GridEye ESP32 ready.") - just log it
    console.log("[ESP32]", trimmed);
    return;
  }

  let data;
  try {
    data = JSON.parse(trimmed);
  } catch (err) {
    console.error("Failed to parse line as JSON:", trimmed);
    return;
  }

  try {
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    if (response.ok) {
      console.log("Sent:", data, "-> Response:", result.message || result);
    } else {
      console.error("Backend rejected data:", result);
    }
  } catch (err) {
    console.error("Failed to reach backend:", err.message);
  }
});
