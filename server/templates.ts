import type { ProjectData } from '../src/shared/workshopTypes.ts'

export function buildProjectTemplate(
  template: ProjectData['template']
): ProjectData {
  if (template === 'arm') {
    return {
      template: 'arm',
      parts: [
        {
          id: 'p-base',
          name: 'Turntable Base',
          kind: 'cylinder',
          color: '#e6e8eb',
          pos: [0, 0.08, 0],
          rot: [0, 0, 0],
          dims: [1.8, 0.16, 1.8],
        },
        {
          id: 'p-turret',
          name: 'Servo Turret',
          kind: 'cylinder',
          color: '#ff6b35',
          pos: [-0.2, 0.38, -0.15],
          rot: [0, 0, 0],
          dims: [0.6, 0.45, 0.6],
        },
        {
          id: 'p-boom',
          name: 'Upper Arm Boom',
          kind: 'box',
          color: '#ff6b35',
          pos: [-0.25, 0.95, -0.15],
          rot: [0, 0, 0.18],
          dims: [0.28, 1.0, 0.24],
        },
        {
          id: 'p-forearm',
          name: 'Forearm Link',
          kind: 'box',
          color: '#0f8a8a',
          pos: [0.25, 1.42, -0.15],
          rot: [0, 0, 0.15],
          dims: [0.95, 0.24, 0.24],
        },
      ],
      electronics: [
        {
          id: 'e-uno',
          catalogId: 'arduino-uno',
          name: 'Arduino UNO',
          category: 'mcu',
          pos: [0.35, 0.18, 0.42],
          pins: ['5V', 'GND', 'D5', 'D6', 'D9', 'D10', 'A0'],
        },
        {
          id: 'e-servo1',
          catalogId: 'servo-sg90',
          name: 'Base Servo',
          category: 'actuator',
          pos: [-0.2, 0.65, -0.15],
          pins: ['VCC', 'GND', 'SIG'],
        },
      ],
      wires: [
        {
          id: 'w-1',
          fromComponentId: 'e-uno',
          fromPin: '5V',
          toComponentId: 'e-servo1',
          toPin: 'VCC',
          color: '#ef4444',
          kind: 'power',
        },
        {
          id: 'w-2',
          fromComponentId: 'e-uno',
          fromPin: 'GND',
          toComponentId: 'e-servo1',
          toPin: 'GND',
          color: '#141a17',
          kind: 'gnd',
        },
        {
          id: 'w-3',
          fromComponentId: 'e-uno',
          fromPin: 'D9',
          toComponentId: 'e-servo1',
          toPin: 'SIG',
          color: '#ff6b35',
          kind: 'signal',
        },
      ],
      codeMode: 'blocks',
      codeCpp: `#include <Servo.h>\nServo armServo;\nint motorL = 5;\nint motorR = 6;\n\nvoid setup() {\n  armServo.attach(9);\n}\n\nvoid loop() {\n  armServo.write(90); // pin 9\n  delay(500);\n}`,
      blocks: [
        { id: 'b-1', kind: 'when_started' },
        { id: 'b-2', kind: 'repeat_forever' },
        { id: 'b-3', kind: 'set_servo', param: 90, pin: 9 },
        { id: 'b-4', kind: 'wait_ms', param: 500 },
      ],
      simulation: { environment: 'earth', speed: 1 },
    }
  }

  if (template === 'humanoid') {
    return {
      template: 'humanoid',
      parts: [
        {
          id: 'p-torso',
          name: 'Torso Frame',
          kind: 'box',
          color: '#2453d6',
          pos: [0, 1.8, 0],
          rot: [0, 0, 0],
          dims: [1.2, 1.3, 0.5],
        },
        {
          id: 'p-head',
          name: 'OLED Head',
          kind: 'box',
          color: '#ff6b35',
          pos: [0, 2.75, 0],
          rot: [0, 0, 0],
          dims: [0.5, 0.45, 0.3],
        },
        {
          id: 'p-leg-l',
          name: 'Left Leg',
          kind: 'leg',
          color: '#0f8a8a',
          pos: [-0.38, 0.72, 0],
          rot: [0, 0, 0],
          dims: [0.26, 1.05, 0.26],
        },
        {
          id: 'p-leg-r',
          name: 'Right Leg',
          kind: 'leg',
          color: '#0f8a8a',
          pos: [0.38, 0.72, 0],
          rot: [0, 0, 0],
          dims: [0.26, 1.05, 0.26],
        },
      ],
      electronics: [
        {
          id: 'e-uno',
          catalogId: 'arduino-uno',
          name: 'Arduino UNO',
          category: 'mcu',
          pos: [0, 1.85, 0.28],
          pins: ['5V', 'GND', 'D5', 'D6', 'D9', 'D10', 'SDA', 'SCL'],
        },
        {
          id: 'e-oled',
          catalogId: 'oled',
          name: 'OLED Display',
          category: 'display',
          pos: [0, 2.75, 0.16],
          pins: ['VCC', 'GND', 'SCL', 'SDA'],
        },
      ],
      wires: [
        {
          id: 'w-1',
          fromComponentId: 'e-uno',
          fromPin: '5V',
          toComponentId: 'e-oled',
          toPin: 'VCC',
          color: '#ef4444',
          kind: 'power',
        },
        {
          id: 'w-2',
          fromComponentId: 'e-uno',
          fromPin: 'SDA',
          toComponentId: 'e-oled',
          toPin: 'SDA',
          color: '#3b82f6',
          kind: 'signal',
        },
      ],
      codeMode: 'cpp',
      codeCpp: `int motorL = 5;\nint motorR = 6;\n\nvoid setup() {\n  pinMode(motorL, OUTPUT);\n  pinMode(motorR, OUTPUT);\n}\n\nvoid loop() {\n  forward();\n  delay(400);\n}`,
      blocks: [
        { id: 'b-1', kind: 'when_started' },
        { id: 'b-2', kind: 'repeat_forever' },
        { id: 'b-3', kind: 'drive_forward' },
        { id: 'b-4', kind: 'wait_ms', param: 400 },
      ],
      simulation: { environment: 'mars', speed: 1 },
    }
  }

  if (template === 'blank') {
    return {
      template: 'blank',
      parts: [
        {
          id: 'p-plate',
          name: 'Chassis Plate',
          kind: 'box',
          color: '#e5484d',
          pos: [0, 0.45, 0],
          rot: [0, 0, 0],
          dims: [2.2, 0.25, 1.4],
        },
      ],
      electronics: [],
      wires: [],
      codeMode: 'cpp',
      codeCpp: `void setup() {\n  // Initialize pins\n}\n\nvoid loop() {\n  // Your robot logic\n}`,
      blocks: [{ id: 'b-1', kind: 'when_started' }],
      simulation: { environment: 'earth', speed: 1 },
    }
  }

  // Default: crawler / rover
  const isRover = template === 'rover'
  return {
    template,
    parts: [
      {
        id: 'p-chassis',
        name: 'Chassis Plate',
        kind: 'box',
        color: '#d81b28',
        pos: [0, 0.68, 0],
        rot: [0, 0, 0],
        dims: [2.2, 0.36, 1.45],
      },
      ...(isRover
        ? [
            {
              id: 'p-wl',
              name: 'Left Wheel',
              kind: 'wheel' as const,
              color: '#16191d',
              pos: [0.15, 0.55, -0.88] as [number, number, number],
              rot: [0, 0, 0] as [number, number, number],
              dims: [0.95, 0.95, 0.24] as [number, number, number],
            },
            {
              id: 'p-wr',
              name: 'Right Wheel',
              kind: 'wheel' as const,
              color: '#16191d',
              pos: [0.15, 0.55, 0.88] as [number, number, number],
              rot: [0, 0, 0] as [number, number, number],
              dims: [0.95, 0.95, 0.24] as [number, number, number],
            },
          ]
        : [
            {
              id: 'p-leg1',
              name: 'Front Left Leg',
              kind: 'leg' as const,
              color: '#2453d6',
              pos: [0.72, 0.38, -0.85] as [number, number, number],
              rot: [-0.25, 0, 0] as [number, number, number],
              dims: [0.16, 0.72, 0.16] as [number, number, number],
            },
            {
              id: 'p-leg2',
              name: 'Front Right Leg',
              kind: 'leg' as const,
              color: '#2453d6',
              pos: [0.72, 0.38, 0.85] as [number, number, number],
              rot: [0.25, 0, 0] as [number, number, number],
              dims: [0.16, 0.72, 0.16] as [number, number, number],
            },
            {
              id: 'p-leg3',
              name: 'Rear Left Leg',
              kind: 'leg' as const,
              color: '#2453d6',
              pos: [-0.72, 0.38, -0.85] as [number, number, number],
              rot: [-0.25, 0, 0] as [number, number, number],
              dims: [0.16, 0.72, 0.16] as [number, number, number],
            },
            {
              id: 'p-leg4',
              name: 'Rear Right Leg',
              kind: 'leg' as const,
              color: '#2453d6',
              pos: [-0.72, 0.38, 0.85] as [number, number, number],
              rot: [0.25, 0, 0] as [number, number, number],
              dims: [0.16, 0.72, 0.16] as [number, number, number],
            },
          ]),
    ],
    electronics: [
      {
        id: 'e-uno',
        catalogId: 'arduino-uno',
        name: 'Arduino UNO',
        category: 'mcu',
        pos: [-0.32, 0.9, -0.05],
        pins: ['5V', 'GND', 'D5', 'D6', 'D9', 'D10', 'A0'],
      },
      {
        id: 'e-ultra',
        catalogId: 'ultrasonic',
        name: 'Ultrasonic Sensor',
        category: 'sensor',
        pos: [1.12, 0.68, 0],
        pins: ['VCC', 'TRIG', 'ECHO', 'GND'],
      },
    ],
    wires: [
      {
        id: 'w-1',
        fromComponentId: 'e-uno',
        fromPin: '5V',
        toComponentId: 'e-ultra',
        toPin: 'VCC',
        color: '#ef4444',
        kind: 'power',
      },
      {
        id: 'w-2',
        fromComponentId: 'e-uno',
        fromPin: 'GND',
        toComponentId: 'e-ultra',
        toPin: 'GND',
        color: '#141a17',
        kind: 'gnd',
      },
      {
        id: 'w-3',
        fromComponentId: 'e-uno',
        fromPin: 'D9',
        toComponentId: 'e-ultra',
        toPin: 'TRIG',
        color: '#ff6b35',
        kind: 'signal',
      },
      {
        id: 'w-4',
        fromComponentId: 'e-uno',
        fromPin: 'D10',
        toComponentId: 'e-ultra',
        toPin: 'ECHO',
        color: '#29abe2',
        kind: 'signal',
      },
    ],
    codeMode: 'cpp',
    codeCpp: `#include <NewPing.h>\n// ====== BO MOTORS ======\nint motorL = 5;\nint motorR = 6;\n// ===== ULTRASONIC ======\nNewPing sonar(9, 10);\n\nvoid setup() {\n  pinMode(motorL, OUTPUT);\n  pinMode(motorR, OUTPUT);\n}\n\nvoid loop() {\n  int cm = sonar.ping_cm();\n  if (cm > 20) forward();\n  else turnLeft();\n}`,
    blocks: [
      { id: 'b-1', kind: 'when_started' },
      { id: 'b-2', kind: 'repeat_forever' },
      { id: 'b-3', kind: 'if_ultrasonic_lt', param: 20 },
    ],
    simulation: { environment: 'earth', speed: 1 },
  }
}
