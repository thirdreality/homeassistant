import * as m from "zigbee-herdsman-converters/lib/modernExtend";

export default {
  zigbeeModel: ["3RAS1098Z"],
  model: "3RAS1098Z",
  vendor: "Third Reality, Inc",
  description: "Smart Alarm Siren",
  ota: true,
  extend: [
    m.deviceAddCustomCluster("3rSirenSpecialcluster", {
        name: "3rSirenSpecialcluster",
        ID: 0xff01,
        manufacturerCode: 0x1407,
        attributes: {
            sirenWaitSeconds: {name: "sirenWaitSeconds", ID: 0x0080, type: 0x20, write: true, max: 0xff},
        },
        commands: {},
        commandsResponse: {},
    }),
    m.iasZoneAlarm({
      zoneType: "generic",
      zoneAttributes: ["alarm_1"],
    }),
    m.iasWarning(),
    m.numeric({
      name: "song",
      unit: "",
      valueMin: 0,
      valueMax: 100,
      cluster: "genMultistateValue",
      attribute: "presentValue",
      description: "Set the song",
      access: "ALL",
    }),
    m.numeric({
      name: "wait_siren_seconds",
      unit: "seconds",
      valueMin: 0,
      valueMax: 255,
      cluster: "3rSirenSpecialcluster",
      attribute: "sirenWaitSeconds",
      description: "Set the wait time",
      access: "ALL",
    }),
  ],
};
