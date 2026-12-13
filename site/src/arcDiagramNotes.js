// Notes shown in the ARC diagram details panel, one entry per block and per frame.
// Ben: write one or two sentences per entry, plain English, no 's possessives (write "the sensor registers", not "the sensor's registers").
// An empty string shows nothing in the panel. Keys must match the block and frame ids in components/ArcDiagram.jsx.
const notes = {
  // Blocks
  i2cSensors: 'Hardware sensors on the bus that take real-time measurements and hold them in their registers. ARC reads those registers and stores the readings in the Sensor object that controls each sensor.',
  muxes: 'I²C multiplexers let more sensors connect to the ARSENAL over one bus. When muxes are used, the I2CBus keeps track of them, selects their channels and reads each sensor through its mux.',
  i2cBus: 'The object that represents a full I²C bus, including any multiplexers on it. The I2CBus controls sensor access to the bus through mutual exclusion: a Sensor task can use the bus only when the mutex (the bus key) is available.',
  sensor: 'The core, front-facing object that represents one sensor on the bus. Each instance controls a different sensor and runs a FreeRTOS task that reads through the I2CBus and updates the readings stored in the object. This is where ARC is mutable: functions, offsets, variables and count systems can be appended to a sensor, so a new sensor is built through this interface without low-level knowledge of communication protocols or embedded firmware, while still running on lean ESP-IDF firmware.',
  rs485Comm: 'The class that runs the RS-485 communication protocol with the V5 Brain. It listens for received bytes in a higher-priority FreeRTOS task and feeds them to a state machine that assembles a full packet from the V5. From a full packet it reads data such as the requested sensors or offset settings, then builds a reply to send back down the wire over RS-485.',
  lockGuard: 'LockGuard protects mutual exclusion across ARC. Creating a LockGuard locks the mutex, and the mutex unlocks when the LockGuard goes out of scope, so a mutex is never left locked or released by mistake.',
  sdLogger: '',
  ifaceSensor: 'The abstract parent class of Sensor, which lets RS485Comm store Sensor objects in one consistent form. It is never used as an instance itself; it gives RS485Comm a consistent workflow for parsing and replying, exposing the functions it needs, such as getReadings() and setOffsets().',
  packetComp: 'The code that compiles RS-485 packets. Each packet is built in the format its header requests, with data pulled from the sensors, timestamps added and a checksum calculated.',
  parser: 'The parser handles each packet case, taking in the requested sensor data and the offsets sent from the V5 Brain.',
  transceiver: 'The hardware connected to RS485Comm. ARC sends data over UART to the transceiver, which converts it to RS-485 and sends it to the V5 Brain.',
  v5: 'The VEX V5 Brain itself. It sends requests down the wire, and ARC answers them with sensor data.',
  // Frames
  hardware: 'Sensors on the ARSENAL are either wired to the board or connected by RJ9 cables. Every sensor connects to the I²C bus directly or through an I²C multiplexer, and ARC selects a channel to reach each one.',
  controller: 'The core ARC software. The Sensor, I2CBus and RS485Comm classes run on the ESP32-S3, using FreeRTOS tasks to collect sensor data and listen for incoming RS-485 packets. The controller manages all outgoing connections and sensor polling across the board.',
  robot: 'The hardware that connects the ARSENAL to the V5 Brain, including the V5 Brain itself.',
};

export default notes;
