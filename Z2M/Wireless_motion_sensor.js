import * as m from "zigbee-herdsman-converters/lib/modernExtend";
import * as exposes from "zigbee-herdsman-converters/lib/exposes";
import fz from "zigbee-herdsman-converters/converters/fromZigbee";
import { Zcl } from "zigbee-herdsman";
const e = exposes.presets;

export default {
  zigbeeModel: ["3RMS16BZ"],
  model: "3RMS16BZ",
  vendor: "Third Reality",
  description: "Wireless motion sensor",
  fromZigbee: [fz.ias_occupancy_alarm_1, fz.battery],
  toZigbee: [],
  ota: true,
  exposes: [e.occupancy(), e.battery_low(), e.battery(), e.battery_voltage()],
  configure: async (device, coordinatorEndpoint) => {
    const endpoint = device.getEndpoint(1);
    await endpoint.read("genPowerCfg", ["batteryPercentageRemaining"]);
    await endpoint.read("3rMotionSpecialCluster", ["coolDownTime"]);
    device.powerSource = "Battery";
    device.save();
  },
  extend: [
    m.deviceAddCustomCluster("3rMotionSpecialCluster", {
      name: "3rMotionSpecialCluster",
      ID: 0xff01,
      manufacturerCode: 0x1233,
      attributes: {
        coolDownTime: {
          name: "coolDownTime",
          ID: 0x0001,
          type: Zcl.DataType.UINT16,
          write: true,
          max: 0xffff,
        },
        sirenZoneid: {
          name: "sirenZoneid",
          ID: 0x0004,
          type: 0x0020,
          write: true,
          max: 0xff,
        },
      },
      commands: {},
      commandsResponse: {},
    }),
    m.numeric({
      name: "cooldown",
      unit: "s",
      valueMin: 5,
      valueMax: 3600,
      cluster: "3rMotionSpecialCluster",
      attribute: "coolDownTime",
      description:
        "Cooldown time between motion detections (seconds, 5-3600, default: 30)",
      access: "ALL",
    }),
    m.numeric({
      name: "siren_zone_id",
      unit: "",
      valueMin: 0,
      valueMax: 255,
      scale: 1,
      cluster: "3rMotionSpecialCluster",
      attribute: "sirenZoneid",
      description: "Siren zone ID",
      access: "ALL",
    }),
  ],
};
