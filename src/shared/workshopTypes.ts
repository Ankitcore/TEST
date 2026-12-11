export type EnvironmentId = 'earth' | 'moon' | 'mars' | 'zerog'

export type CadPartKind = 'box' | 'cylinder' | 'wheel' | 'leg' | 'prism'

export interface CadPart {
  id: string
  name: string
  kind: CadPartKind
  color: string
  pos: [number, number, number]
  rot: [number, number, number]
  dims: [number, number, number] // width, height, depth in scene units (1 unit = 50mm)
}

export type ElectronicCategory =
  | 'mcu'
  | 'sensor'
  | 'actuator'
  | 'display'
  | 'power'

export interface ElectronicComponent {
  id: string
  catalogId: string
  name: string
  category: ElectronicCategory
  pos: [number, number, number]
  pins: string[]
}

export interface WireConnection {
  id: string
  fromComponentId: string
  fromPin: string
  toComponentId: string
  toPin: string
  color: string
  kind: 'power' | 'gnd' | 'signal'
}

export type CodeBlockKind =
  | 'when_started'
  | 'repeat_forever'
  | 'if_ultrasonic_lt'
  | 'drive_forward'
  | 'turn_left'
  | 'set_servo'
  | 'wait_ms'

export interface CodeBlock {
  id: string
  kind: CodeBlockKind
  param?: number
  pin?: number
}

export interface ProjectData {
  template: 'crawler' | 'arm' | 'humanoid' | 'rover' | 'blank'
  parts: CadPart[]
  electronics: ElectronicComponent[]
  wires: WireConnection[]
  codeMode: 'cpp' | 'blocks'
  codeCpp: string
  blocks: CodeBlock[]
  simulation: {
    environment: EnvironmentId
    speed: number
  }
}

export interface ElectronicsCatalogItem {
  catalogId: string
  name: string
  subtitle: string
  category: ElectronicCategory
  pins: string[]
  defaultPos: [number, number, number]
}

export const ELECTRONICS_CATALOG: ElectronicsCatalogItem[] = [
  {
    catalogId: 'arduino-uno',
    name: 'Arduino UNO',
    subtitle: 'ATmega328P microcontroller',
    category: 'mcu',
    pins: ['5V', 'GND', 'D5', 'D6', 'D9', 'D10', 'A0', 'SDA', 'SCL'],
    defaultPos: [-0.2, 0.85, 0],
  },
  {
    catalogId: 'esp32-subo',
    name: 'ESP32 / SUBO',
    subtitle: 'Wi-Fi + BLE MCU board',
    category: 'mcu',
    pins: ['3V3', 'GND', 'GPIO4', 'GPIO5', 'GPIO18', 'GPIO19', 'ADC1'],
    defaultPos: [-0.2, 0.85, 0],
  },
  {
    catalogId: 'bo-motor',
    name: 'DC Motor',
    subtitle: 'BO geared drive motor',
    category: 'actuator',
    pins: ['VCC', 'GND', 'IN1'],
    defaultPos: [0.35, 0.38, 0.65],
  },
  {
    catalogId: 'servo-sg90',
    name: 'Servo Motor',
    subtitle: 'SG90 180° micro servo',
    category: 'actuator',
    pins: ['VCC', 'GND', 'SIG'],
    defaultPos: [0.65, 0.82, 0.45],
  },
  {
    catalogId: 'ultrasonic',
    name: 'Ultrasonic Sensor',
    subtitle: 'HC-SR04 distance (2–400 cm)',
    category: 'sensor',
    pins: ['VCC', 'TRIG', 'ECHO', 'GND'],
    defaultPos: [1.1, 0.72, 0],
  },
  {
    catalogId: 'ir-sensor',
    name: 'IR Sensor',
    subtitle: 'Line & obstacle detect',
    category: 'sensor',
    pins: ['VCC', 'GND', 'OUT'],
    defaultPos: [0.95, 0.55, 0.35],
  },
  {
    catalogId: 'ldr',
    name: 'LDR Sensor',
    subtitle: 'Ambient light level',
    category: 'sensor',
    pins: ['VCC', 'GND', 'AO'],
    defaultPos: [0.4, 0.85, -0.35],
  },
  {
    catalogId: 'dht11',
    name: 'DHT11 Sensor',
    subtitle: 'Temp + humidity',
    category: 'sensor',
    pins: ['VCC', 'DATA', 'GND'],
    defaultPos: [-0.65, 0.85, 0.35],
  },
  {
    catalogId: 'oled',
    name: 'OLED Display',
    subtitle: 'SSD1306 128×64 I2C',
    category: 'display',
    pins: ['VCC', 'GND', 'SCL', 'SDA'],
    defaultPos: [0.55, 0.88, -0.28],
  },
  {
    catalogId: 'breadboard',
    name: 'Breadboard',
    subtitle: 'Mini 170-pt tie board',
    category: 'power',
    pins: ['+5V', 'GND', 'ROW1', 'ROW2'],
    defaultPos: [-0.75, 0.82, -0.25],
  },
  {
    catalogId: 'battery-li',
    name: 'Battery Pack',
    subtitle: '7.4V Li-ion 2S supply',
    category: 'power',
    pins: ['V+', 'GND'],
    defaultPos: [-0.85, 0.86, 0.25],
  },
]

export function generateCppFromBlocks(blocks: CodeBlock[]): string {
  const hasUltrasonic = blocks.some((b) => b.kind === 'if_ultrasonic_lt')
  const hasServo = blocks.some((b) => b.kind === 'set_servo')
  const lines: string[] = []
  if (hasUltrasonic) lines.push('#include <NewPing.h>')
  if (hasServo) lines.push('#include <Servo.h>')
  if (hasUltrasonic) lines.push('NewPing sonar(9, 10);')
  if (hasServo) lines.push('Servo armServo;')
  lines.push('int motorL = 5;')
  lines.push('int motorR = 6;')
  lines.push('')
  lines.push('void setup() {')
  if (hasServo) lines.push('  armServo.attach(9);')
  lines.push('  pinMode(motorL, OUTPUT);')
  lines.push('  pinMode(motorR, OUTPUT);')
  lines.push('}')
  lines.push('')
  lines.push('void loop() {')

  for (const block of blocks) {
    if (block.kind === 'when_started' || block.kind === 'repeat_forever') {
      continue
    }
    if (block.kind === 'if_ultrasonic_lt') {
      lines.push(`  int cm = sonar.ping_cm();`)
      lines.push(`  if (cm > 0 && cm < ${block.param ?? 20}) {`)
      lines.push('    turnLeft();')
      lines.push('  } else {')
      lines.push('    forward();')
      lines.push('  }')
    } else if (block.kind === 'drive_forward') {
      lines.push('  forward();')
    } else if (block.kind === 'turn_left') {
      lines.push('  turnLeft();')
    } else if (block.kind === 'set_servo') {
      lines.push(`  armServo.write(${block.param ?? 90}); // pin ${block.pin ?? 9}`)
    } else if (block.kind === 'wait_ms') {
      lines.push(`  delay(${block.param ?? 500});`)
    }
  }

  lines.push('}')
  return lines.join('\n')
}
