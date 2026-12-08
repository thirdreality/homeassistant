import * as m from "zigbee-herdsman-converters/lib/modernExtend";

export default {
  zigbeeModel: ["3RFS1108Z"],
  model: "3RFS1108Z",
  vendor: "Third Reality, Inc",
  description: "Smart Stove Sensor SZ20",
  ota: true,
  extend: [
    m.battery(),
    m.identify(),
    m.temperature(),
    m.occupancy(),
    m.iasZoneAlarm({
      zoneType: "generic",
      zoneAttributes: ["alarm_1"],
    }),
  ],
};
