import * as m from "zigbee-herdsman-converters/lib/modernExtend";

export default {
    zigbeeModel: ["3RWS18BZ"],
    model: "3RWS18BZ",
    vendor: "Third Reality, Inc",
    description: "Water sensor",
    ota: true,
    extend: [
      m.deviceAddCustomCluster("3rWaterSensorcluster", {
        name: "3rWaterSensorcluster",
        ID: 0xff01,
        manufacturerCode: 0x1233,
        attributes: {
          sirenOnOff: { name: "sirenOnOff", ID: 0x0010, type: 0x0020, write: true, max: 0x01 },
          sirenMintues: { name: "sirenMintues", ID: 0x0011, type: 0x0020, write: true, max: 0xff },
          sirenZoneid: {name: "sirenZoneid", ID: 0x0004, type: 0x0020, write: true, max: 0xff}
        },
        commands: {},
        commandsResponse: {},
      }),
      m.iasZoneAlarm({
        zoneType: "water_leak",
        zoneAttributes: ["alarm_1", "battery_low"],
      }),
      m.battery(),
      m.numeric({
        name: "siren_mintues",
        unit: "min",
        valueMin: 0,
        valueMax: 255,
        cluster: "3rWaterSensorcluster",
        attribute: "sirenMintues",
        description:
          "Sets the buzzers beeping mode for water-leak alerts.(0 = continuous;values = beeping duration (minutes).)",
        access: "ALL",
      }),
      m.binary({
        name: "sirenOnOff",
        valueOn: ["ON", 1],
        valueOff: ["OFF", 0],
        cluster: "3rWaterSensorcluster",
        attribute: "sirenOnOff",
        description: "Turns the water-leak detection buzzer on or off.",
        access: "ALL",
      }),
      m.numeric({
        name: "siren_zone_id",
        unit: "",
        valueMin: 0,
        valueMax: 255,
        scale: 1,
        cluster: "3rWaterSensorcluster",
        attribute: "sirenZoneid",
        description: "Siren zone ID",
        access: "ALL",
      }),
    ],
};
