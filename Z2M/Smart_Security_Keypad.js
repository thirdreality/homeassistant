const exposes = require('zigbee-herdsman-converters/lib/exposes');
const fz = require('zigbee-herdsman-converters/converters/fromZigbee');
const e = exposes.presets;
const reporting = require('zigbee-herdsman-converters/lib/reporting');
const {getValue, putValue, clearValue} = require('zigbee-herdsman-converters/lib/store');

const definition = {
    zigbeeModel: ['3RAK1099Z'],
    model: '3RAK1099Z',
    vendor: 'Third Reality, Inc',
    description: 'Smart Security Keypad',
    ota: true,
    fromZigbee: [
        {
            cluster: 'ssIasAce',
            type: ['commandArm', 'commandEmergency', 'commandFire', 'commandPanic', 'commandGetPanelStatus'],
            convert: (model, msg, publish, options, meta) => {
                if (msg.type === 'commandArm') {
                    const code = msg.data.code || '';
                    const mode = msg.data.armmode;
                    const lookup = {0: 'disarm', 1: 'arm_day_zones', 2: 'arm_night_zones', 3: 'arm_all_zones'};

                    let notif;
                    let resultText;

                    // 状态按设备（IEEE 地址）隔离存储，多台 Keypad 互不影响。
                    const isArmed = getValue(meta.device, 'isArmed', false);
                    const savedArmCode = getValue(meta.device, 'savedArmCode', '');

                    if (mode === 0) {
                        // disarm
                        if (!isArmed || code === savedArmCode) {
                            putValue(meta.device, 'isArmed', false);
                            clearValue(meta.device, 'savedArmCode');
                            notif = 0;
                            resultText = 'disarm successful';
                        } else {
                            notif = 4;
                            const endpoint = msg.endpoint;
                            setTimeout(() => {
                                endpoint.commandResponse('ssIasAce', 'armRsp',
                                    {armnotification: 4}, {}, msg.meta.zclTransactionSequenceNumber
                                ).catch(() => {});
                            }, 200);
                            return {};
                        }
                    } else {
                        // 布防
                        putValue(meta.device, 'savedArmCode', code);
                        putValue(meta.device, 'isArmed', true);
                        notif = mode;
                        resultText = lookup[mode];
                    }

                    const endpoint = msg.endpoint;
                    const seq = msg.meta.zclTransactionSequenceNumber;
                    setTimeout(() => {
                        endpoint.commandResponse(
                            'ssIasAce', 'armRsp', {armnotification: notif}, {}, seq
                        ).catch(() => {});
                    }, 200);

                    return {arm_action: resultText, arm_code: code};
                }
                if (msg.type === 'commandGetPanelStatus') {
                    const notif = getValue(meta.device, 'isArmed', false) ? 1 : 0;
                    const endpoint = msg.endpoint;
                    const seq = msg.meta.zclTransactionSequenceNumber;
                    setTimeout(() => {
                        endpoint.commandResponse('ssIasAce', 'armRsp',
                            {armnotification: notif}, {}, seq
                        ).catch(() => {});
                    }, 200);
                    return {};
                }
            },
        },

        fz.battery,
    ],

    toZigbee: [],
    configure: async (device, coordinatorEndpoint) => {
        const endpoint = device.getEndpoint(1);
        await reporting.bind(endpoint, coordinatorEndpoint, ['ssIasAce']);
        await reporting.batteryPercentageRemaining(endpoint);
    },
    exposes: [
        {type: 'text', name: 'arm_action', property: 'arm_action', access: 1, description: 'Current Arm Action'},
        e.battery(),
    ],
};

module.exports = definition;
