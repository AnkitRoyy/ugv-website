import ashwiniImage from '../assets/projects/ashwini_3.jpeg';
import avniImage from '../assets/projects/avni_1.jpeg';
import valkyrieImage from '../assets/projects/valkyrie_2.jpg';
import agniImage from '../assets/projects/agni.jpg';
import centaurImage from '../assets/projects/centaur_2.png';
import airawatImage from '../assets/projects/airawat.jpg';
import kurmImage from '../assets/projects/KURM.JPEG';

export const BOTS = [
  {
    n: 'Ashwini',
    platform: 'UGV',
    focus: 'Autonomous navigation',
    image: ashwiniImage,
    d: 'Two-wheeled drive skid-steering UGV built for IGVC 2025 AutoNav on a 6063 Al T-slot extrusion chassis. Equipped with RPLiDAR A3M1, Intel RealSense D455, and RTK GPS, running ROS Noetic with EKF sensor fusion, move_base, and a 1 km LoRa wireless e-stop.',
    s: [
      'Competition - IGVC 2025 · AutoNav',
      'Drive - Two-wheeled drive · skid steering',
      'Chassis - 6063 Al T-slot extrusion',
      'Sensors - RPLiDAR A3M1 · RealSense D455 · RTK GPS',
      'Software - ROS Noetic · EKF · move_base',
      'Safety - LoRa wireless e-stop · 1 km range',
      'Top speed - 35 km/h'
    ]
  },
  {
    n: 'Avni',
    platform: 'UGV',
    focus: 'UGVC · autonomy',
    image: avniImage,
    d: 'UGVC rover built on an Al 6061 sheet metal modular chassis with a passive rocker system and in-house 3D printed custom wheels. Runs a decentralized ROS 2 autonomy stack with integrated sensing and onboard compute.',
    s: [
      'Competition - Unmanned Ground Vehicle Challenge',
      'Platform - UGVC rover',
      'Chassis - Al 6061 sheet metal modular',
      'Suspension - Passive rocker system',
      'Wheels - In-house 3D printed custom',
      'Software - Decentralized ROS 2 architecture',
      'Payload - Integrated sensing and computing'
    ]
  },
  {
    n: 'Valkyrie',
    platform: 'UAV',
    focus: 'Perception · sensing',
    image: valkyrieImage,
    d: 'Valkyrie is an S500 composite UAV equipped for environmental monitoring, depth estimation and photogrammetry. Its payload combines environmental sensors, 64MP Arducam and FPV imaging, with GNSS positioning, IMU fusion and manual FPV control.',
    s: [
      'Competition - ISDC 2026',
      'Frame - S500 composite',
      'Sensors - SHT45 · BME688 · Optical dust · GPS-IMU',
      'Imaging - 64MP Arducam · FPV camera',
      'Navigation - GNSS positioning · IMU fusion · Manual FPV control',
      'Perception - Environmental monitoring · Depth estimation · Photogrammetry',
      'Software - Pixhawk · Raspberry Pi 4 · MAVLink · MAVProxy',
      'Communication - 433MHz SiK telemetry · 5.8GHz FPV'
    ]
  },
  {
    n: 'Agni',
    platform: 'UGV',
    focus: 'Navigation · sensor fusion',
    image: agniImage,
    d: 'AGNI (Autonomous Ground-Based Navigation Inspector) is an autonomous rover built on an Al 6061 sheet metal modular chassis with a custom inverted-V suspension for unstructured, GPS-denied terrain. Combines LiDAR, stereo vision, GPS-IMU, and wheel encoders through adaptive sensor fusion, Dynamic Window Approach obstacle avoidance, and YOLO-based object detection.',
    s: [
      'Platform - Autonomous ground vehicle',
      'Chassis - Al 6061 sheet metal modular',
      'Operating environment - Unstructured · GPS-denied',
      'Suspension - Custom inverted-V',
      'Sensors - LiDAR · stereo vision · GPS-IMU · wheel encoders',
      'Navigation - Adaptive sensor fusion · Dynamic Window Approach',
      'Perception - YOLO-based object detection',
      'Research - ICCE 2026'
    ]
  },
  {
    n: 'Centaur',
    platform: 'UGV',
    focus: 'First autonomous rover',
    image: centaurImage,
    d: 'UGV-DTU’s first autonomous rover, built on an Al 6061 sheet metal modular chassis for foundational self-driving and mechanical platform development.',
    s: [
      'Platform - Autonomous ground rover',
      'Chassis - Al 6061 sheet metal modular',
      'Role - UGV-DTU’s first rover'
    ]
  },
  {
    n: 'Airawat',
    platform: 'UGV',
    focus: 'Vision · localization',
    image: airawatImage,
    d: 'Autonomous ground vehicle built on an Al 6061 sheet metal modular chassis, focused on computer vision, localization, and drivetrain stability.',
    s: [
      'Platform - Ground vehicle',
      'Chassis - Al 6061 sheet metal modular',
      'Focus - Computer vision · localization'
    ]
  },
  {
    n: 'Kurm',
    platform: 'UGV',
    focus: 'Planning · perception · RTK-GPS',
    image: kurmImage,
    d: 'Autonomous ground vehicle built on an Al 6061 sheet metal modular chassis, integrating RTK-GPS localization with path planning and perception for uneven terrain.',
    s: [
      'Platform - Ground vehicle',
      'Chassis - Al 6061 sheet metal modular',
      'Focus - Path planning · perception',
      'Localization - RTK-GPS'
    ]
  }
];
