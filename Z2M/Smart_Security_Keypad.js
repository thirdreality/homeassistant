const exposes = require('zigbee-herdsman-converters/lib/exposes');
const fz = require('zigbee-herdsman-converters/converters/fromZigbee');
const e = exposes.presets;
const reporting = require('zigbee-herdsman-converters/lib/reporting');


let savedArmCode = '';
let isArmed = false;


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

                    if (mode === 0) {
                        // disarm
                        if (!isArmed || code === savedArmCode) {
                            isArmed = false;
                            savedArmCode = '';
                            notif = 0;
                            resultText = 'disarm successful';
                        } else {
                            notif = 4;
                            const endpoint = msg.endpoint;
                            setTimeout(() => {
                                // armRsp 是 IAS ACE server->client 命令，必须用 commandResponse 发送，
                                // 用 endpoint.command 会被设备回 UNSUP_COMMAND。
                                endpoint.commandResponse('ssIasAce', 'armRsp',
                                    {armnotification: 4}, {}, msg.meta.zclTransactionSequenceNumber
                                ).catch(() => {});
                            }, 200);
                            return {};  // ← 返回空对象，前端不会变

                        }
                    } else {
                        // 布防
                        savedArmCode = code;
                        isArmed = true;
                        notif = mode;
                        resultText = lookup[mode];
                    }

                    // 用 setTimeout 延迟发送回复，避免 async 问题。
                    // armRsp 是 IAS ACE server->client 命令，必须用 commandResponse 发送，
                    // 用 endpoint.command 会被设备回 UNSUP_COMMAND。
                    const endpoint = msg.endpoint;
                    const seq = msg.meta.zclTransactionSequenceNumber;
                    setTimeout(() => {
                        endpoint.commandResponse(
                            'ssIasAce',
                            'armRsp',
                            {armnotification: notif},
                            {},
                            seq
                        ).catch(() => {});
                    }, 200);

                    return {arm_action: resultText, arm_code: code};

                }
                if (msg.type === 'commandGetPanelStatus') {
                    // Keypad 重启后会发送此命令查询面板状态，回一个 armRsp 同步状态。
                    // 不覆盖 arm_action，避免冲掉之前保存的布防/撤防状态。
                    const notif = isArmed ? 1 : 0;
                    const endpoint = msg.endpoint;
                    const seq = msg.meta.zclTransactionSequenceNumber;
                    setTimeout(() => {
                        // armRsp 是 server->client 命令，用 commandResponse 才不会被回 UNSUP_COMMAND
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
