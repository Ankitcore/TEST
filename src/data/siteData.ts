export type LanguageOption = {
  code: string
  label: string
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'EN', label: 'English' },
  { code: 'ES', label: 'Español' },
  { code: 'FR', label: 'Français' },
  { code: 'DE', label: 'Deutsch' },
  { code: 'PT', label: 'Português' },
  { code: 'IT', label: 'Italiano' },
  { code: 'RU', label: 'Русский' },
  { code: 'AR', label: 'العربية' },
  { code: 'ZH', label: '中文 (简体)' },
  { code: 'JA', label: '日本語' },
  { code: 'KO', label: '한국어' },
]

export const FAQ_ITEMS = [
  {
    q: 'Is it really free?',
    a: 'Yes, completely free. We’re a hardware company, and the tool is how we say thanks to the maker community.',
  },
  {
    q: 'Do I need to download anything?',
    a: 'Nope. It runs right in your browser: Chrome, Edge, Firefox or Safari. Just use a computer, because Constructa needs a big screen to build big robots.',
  },
  {
    q: 'I’m on my phone. Can I use it?',
    a: 'Constructa is built for a desktop-size screen, so it isn’t playable on a phone yet. Drop your email and we’ll send you a link to open your workshop on a computer.',
  },
  {
    q: 'What can I actually build?',
    a: 'Any robot you imagine. Wheels, legs, arms, sensors, motors. Free-form 3D building, not pre-built templates. If you can dream it, you can build it.',
  },
  {
    q: 'What coding languages does it support?',
    a: "Two. Block Coding for beginners and real Arduino C++ when you're ready. The blocks write the C++ for you, so you can switch any time and see exactly what your blocks do.",
  },
  {
    q: 'When do I get access?',
    a: 'Constructa is free to jump into right now. Drop your email too and we’ll send every new feature, release and tip straight to your inbox. If you described a robot you’d build, we might build it and feature you.',
  },
  {
    q: 'Who is AtumX?',
    a: 'A robotics hardware startup based in Chennai, India. Making STEM kits since 2022, used in 500+ schools across four countries. SUBO is our flagship board; Constructa is our workshop in the browser.',
  },
]

export const ELECTRONIC_GROUPS = [
  {
    title: 'MCUs',
    count: 2,
    description: 'Controllers that run your code.',
    accent: '#3B82F6',
    bgSoft: '#EFF6FF',
    borderColor: '#BFDBFE',
    items: [
      { name: 'Arduino', subtitle: 'Microcontroller board' },
      { name: 'SUBO', subtitle: 'ESP32 board (AtumX)' },
    ],
  },
  {
    title: 'Sensors',
    count: 6,
    description: 'Measure the world and report back.',
    accent: '#14B8A6',
    bgSoft: '#F0FDFA',
    borderColor: '#99F6E4',
    items: [
      { name: 'Ultrasonic', subtitle: 'HC-SR04 distance' },
      { name: 'IR Sensor', subtitle: 'Obstacle detect' },
      { name: 'Gas Sensor', subtitle: 'MQ combustible' },
      { name: 'Color Sensor', subtitle: 'TCS3200 RGB' },
      { name: 'LDR Sensor', subtitle: 'Light level' },
      { name: 'DHT11', subtitle: 'Temp + humidity' },
    ],
  },
  {
    title: 'Displays',
    count: 1,
    description: 'Show text and graphics.',
    accent: '#F59E0B',
    bgSoft: '#FFFBEB',
    borderColor: '#FDE68A',
    items: [{ name: 'OLED', subtitle: 'SSD1306 128×64' }],
  },
]

export const STARTER_KIT_ITEMS = [
  { label: 'Servo motors ×4', price: '₹1,200' },
  { label: 'Arduino Uno', price: '₹750' },
  { label: 'Ultrasonic + IR sensors', price: '₹350' },
  { label: 'Chassis + wheels', price: '₹900' },
  { label: 'Battery, wires, breadboard', price: '₹800' },
]

export const ENVIRONMENTS = [
  { id: 'earth', label: 'Earth', gravity: 9.81, dotColor: '#29ABE2' },
  { id: 'moon', label: 'Moon', gravity: 1.62, dotColor: '#F5C518' },
  { id: 'mars', label: 'Mars', gravity: 3.71, dotColor: '#FF6B35' },
  { id: 'zerog', label: 'Zero-G', gravity: 0.0, dotColor: '#8B9590' },
] as const

export type EnvironmentId = (typeof ENVIRONMENTS)[number]['id']

export const MARQUEE_ROBOTS = [
  { src: '/robots/highfive.webp', alt: 'High-five robot' },
  { src: '/constructathon/wall-scorpion.webp', alt: 'Scorpion robot with claws' },
  { src: '/constructathon/wall-duck.webp', alt: 'Two-legged duck robot' },
  { src: '/constructathon/wall-humanoid.webp', alt: 'Humanoid robot' },
  { src: '/robots/spider.webp', alt: 'Six-legged spider robot' },
  { src: '/constructathon/wall-quad.webp', alt: 'Four-legged robot' },
  { src: '/constructathon/wall-car.webp', alt: 'Wheeled car robot' },
  { src: '/constructathon/wall-battle.webp', alt: 'Battle bot' },
  { src: '/robots/car.webp', alt: 'Robot car' },
  { src: '/robots/gripper.webp', alt: 'Gripper robot' },
]
