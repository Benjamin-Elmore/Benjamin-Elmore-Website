// Notes shown in the ARC diagram details panel, one entry per block and per frame.
// Ben: write one or two sentences per entry, plain English, no 's possessives (write "the sensor registers", not "the sensor's registers").
// An empty string shows nothing in the panel. Keys must match the block and frame ids in components/ArcDiagram.jsx.
const notes = {
  // Blocks
  i2cSensors: '',
  muxes: '',
  i2cBus: '',
  sensor: '',
  rs485Comm: '',
  lockGuard: '',
  sdLogger: '',
  ifaceSensor: '',
  packetComp: '',
  parser: '',
  transceiver: '',
  v5: '',
  // Frames
  hardware: '',
  controller: '',
  robot: '',
};

export default notes;
