import { useEffect, useRef, useState } from 'react';
import { navigate } from '../../engines/router';
import sprosLogo from '../../assets/isdc_page/spros-logo.png';

const VALKYRIE_SYSTEMS = {
  mechanical: {
    label: 'Mechanical',
    title: 'Mechanical & Structural',
    summary: 'Structural design, payload handling, camera support, and landing hardware for Valkyrie.',
    features: [
      {
        title: 'Structural Frame Design',
        description: 'Developed the S500 carbon-fiber airframe to provide a lightweight, rigid, and stable platform for mission-critical payloads.',
        points: [
          'Designed the frame for uniform thrust distribution and structural stability.',
          'Analysed load distribution under dynamic thrust and varying wind conditions.',
          'Integrated vibration-isolation mounts to protect sensitive electronics.',
        ],
      },
      {
        title: 'Robotic Gripper and Payload Deployment',
        description: 'Designed a lightweight, servo-operated gripper mechanism for handling and deploying mission payloads.',
        points: [
          'Used a rotating linkage and guided sliding tray for gripping.',
          'Integrated a servo-actuated release mechanism for atmospheric sensor deployment.',
          'Positioned the payload module near the drone’s centreline to minimize centre-of-gravity imbalance.',
        ],
      },
      {
        title: 'Camera Mounting and Landing System',
        description: 'Integrated a compact camera mounting assembly and extended landing gear to support imaging and safe operation.',
        points: [
          'Designed a two-axis servo mount for camera pitch and yaw movement.',
          'Integrated landing legs to provide clearance for the camera assembly.',
          'Used rubber dampers to reduce landing impact.',
        ],
      },
    ],
  },
  electronics: {
    label: 'Electronics',
    title: 'Electronics & Power',
    summary: 'Flight-critical electronics, power management, sensing, and communications integrated for reliable operation.',
    features: [
      {
        title: 'Flight Controller Integration',
        description: 'Integrated the Pixhawk 2.4.8 flight controller to manage the drone’s flight-critical operations and stabilization.',
        points: [
          'Handles stabilization, IMU fusion, and motor mixing.',
          'Integrates GPS-assisted positioning and failsafe routines.',
          'Supports manual pilot control and emergency override.',
        ],
      },
      {
        title: 'Power Distribution and Management',
        description: 'Developed the drone’s electrical power architecture to provide reliable power to propulsion and onboard electronics.',
        points: [
          'Integrated a 4S 10000 mAh Li-Po battery with an XT60-based power distribution board.',
          'Configured 30A BLHeli ESCs for four brushless motors.',
          'Provided regulated 5V power rails for avionics and companion computing.',
          'Used isolated power rails to minimize electrical noise.',
        ],
      },
      {
        title: 'Environmental Sensor Integration',
        description: 'Integrated environmental sensors to collect atmospheric and particulate measurements during scientific missions.',
        points: [
          'SHT45 sensor for temperature and humidity measurements.',
          'BME688 for environmental and gas-related sensing.',
          'Optical dust sensor for particulate monitoring.',
          'Conducted sensor validation through bench and field testing.',
        ],
      },
      {
        title: 'Communication and Hardware Integration',
        description: 'Established the hardware communication infrastructure between flight electronics and the companion computer.',
        points: [
          'Integrated 433MHz SiK telemetry modules.',
          'Connected Raspberry Pi and Pixhawk through UART using TELEM2.',
          'Integrated GPS, compass, and receiver hardware.',
          'Conducted motor calibration, current monitoring, and GPS lock testing.',
        ],
      },
    ],
  },
  software: {
    label: 'Software',
    title: 'Software & Control',
    summary: 'Companion computing, machine learning, ground control, imaging, mapping, and data integrity systems.',
    features: [
      {
        title: 'Companion Computer and MAVLink Communication',
        description: 'Developed the companion-computing infrastructure using Raspberry Pi 4 to communicate with the Pixhawk flight controller and manage onboard data.',
        points: [
          'Established UART-based communication using MAVLink.',
          'Used MAVProxy for telemetry and communication management.',
          'Aggregates environmental sensor readings and transmits them to the ground station.',
          'Maintains separation between companion computing and flight-control authority.',
        ],
      },
      {
        title: 'Machine Learning and Sensor Data Processing',
        description: 'Developed machine-learning approaches to improve environmental sensor accuracy and support intelligent data processing.',
        points: [
          'Uses regression models for environmental sensor calibration.',
          'Implements autoencoder-based noise reduction.',
          'Processes temperature, humidity, and pressure measurements.',
          'Supports RF link-health prediction and pilot behaviour analysis.',
        ],
      },
      {
        title: 'Custom Ground Control Station',
        description: 'Developed a custom Java-based Mission Planner interface for mission monitoring, telemetry visualization, and operational control support.',
        points: [
          'Displays communication link health and environmental data.',
          'Provides GNSS mapping and live tracking.',
          'Integrates camera-control functionality.',
          'Supports pilot authority transition prompts and mission monitoring.',
        ],
      },
      {
        title: 'Scientific Imaging, Mapping and Data Integrity',
        description: 'Developed imaging, mapping, and data-transfer workflows to support scientific observations and reliable mission documentation.',
        points: [
          'Supports high-resolution scientific image capture and photogrammetry with PPK geotagging.',
          'Uses stereo and monocular depth estimation for terrain analysis.',
          'Implements chunked file transmission with selective-repeat ARQ.',
          'Uses CRC32 and SHA256 for data integrity verification.',
        ],
      },
    ],
  },
};

const VALKYRIE_SYSTEM_KEYS = Object.keys(VALKYRIE_SYSTEMS);

const PEGASUS_SYSTEMS = {
  mechanical: {
    label: 'Mechanical',
    title: 'Foldable airframe, aerodynamics, and payload bay.',
    summary: 'Built around a foldable 650 mm carbon-fiber chassis under the 2 kg AUW limit with 15-inch rotor clearance, anti-vibration isolation, and dedicated sensing and release hardware.',
    features: [
      {
        title: 'Structural Configuration',
        description: 'Foldable Tarot TL65B01 Iron Man 650 3K carbon-fiber airframe sized for 15-inch propellers at sub-2 kg all-up weight.',
        points: [
          '650 mm wheelbase (476 g frame) with 460 mm adjacent motor spacing',
          '79 mm tip-to-tip clearance for 15-inch propellers',
          '180 mm ground clearance and glass-fiber anti-vibration mount',
        ],
      },
      {
        title: 'Aerodynamic & CFD Analysis',
        description: '15-inch blades maximize swept area (A = πr²) to keep disc loading and hover power low across crosswind missions.',
        points: [
          'Disc loading of ~43 N/m² at the 2 kg AUW limit',
          'Estimated ~175 W electrical hover power for 10–15 minute missions',
          'Evaluated up to a 25 ft AGL crosswind ceiling',
        ],
      },
      {
        title: 'Camera & Payload Integration',
        description: 'Front-mounted gimbaled camera paired with a servo-actuated sensor drop bay and thermally isolated atmospheric sensing.',
        points: [
          'SIYI A2 Mini ultra-wide-angle (160° FOV) single-axis pitch-tilt gimbal',
          '3D-printed servo-actuated retention & release bay for 50 mm × 14 mm (15–31 g) cylindrical sensor into a 30 cm target zone',
          'SmartElex BME680 mounted away from battery, ESC heat, and prop-wash',
        ],
      },
    ],
  },
  electronics: {
    label: 'Electronics',
    title: '6S propulsion, redundant flight stack, and failsafes.',
    summary: 'High-efficiency 6S brushless propulsion, Holybro Pixhawk 6C avionics, dual-RC spotter arbitration, and multi-layer power and link protections.',
    features: [
      {
        title: 'Propulsion System',
        description: 'Four high-efficiency brushless outrunners driving 15-inch carbon-fiber propellers through opto-isolated 40A ESCs.',
        points: [
          'T-Motor Antigravity MN4006 380KV outrunners (66 g each, up to 92% peak efficiency)',
          '2.2–2.3 kg peak thrust per motor on 6S (> 4:1 thrust-to-weight margin) with T-Motor NS15×5 propellers',
          'T-Motor AIR 40A opto-isolated ESCs (26 g, 40 A continuous / 60 A 10 s burst, 2–6S)',
        ],
      },
      {
        title: 'Flight Controller & Dual-RC Stack',
        description: 'Holybro Pixhawk 6C on an anti-vibration absorber with multi-constellation GNSS and hardware dual-pilot switching.',
        points: [
          'STM32H743 480 MHz FMU, STM32F103 I/O, dual redundant IMUs, MS5611 barometer, 16 PWM outputs',
          'Holybro M8N multi-constellation GNSS receiver',
          'AeroBuddy Dual RC SBUS Multiplexer (< 20 ms switching latency) arbitrating Pilot A (SIYI MK15) and Pilot B / spotter (FlySky FS-i6S / FS-iA10B)',
        ],
      },
      {
        title: 'Power Management & Failsafes',
        description: '6S LiPo distribution splitting avionics, propulsion, and payload rails with automated safety cutoffs.',
        points: [
          'Pro-Range (Orange) 3300 mAh 6S 35C (22.2 V) LiPo via Holybro PM02 V3 and SwiftWing 6S PDB (6S VBAT + 5 V regulated buck)',
          'Spotter master override (< 20 ms), 25 ft AGL altitude boundary, and dual RC-link loss Loiter / RC failsafe',
          '6S LiPo low-voltage cutoff at 21.0 V (3.5 V/cell) triggering Return-to-Launch (RTL)',
        ],
      },
    ],
  },
  software: {
    label: 'Software',
    title: 'Unified 5.8 GHz link, isolated sensor pipeline, and mission logs.',
    summary: 'EKF sensor fusion, single-link control/telemetry/FPV, an isolated ESP32-C3 atmospheric logger, and structured WGS 84 mission outputs.',
    features: [
      {
        title: 'GPS, FPV & Communication Architecture',
        description: 'EKF-fused navigation and a unified 5.8 GHz SIYI MK15 Enterprise ground station without cellular dependency.',
        points: [
          'Holybro M8N GNSS fused in Pixhawk 6C EKF with IMU and MS5611 barometer, plus active altitude geofence',
          'SIYI MK15 Enterprise (5.5-inch 1000-nit screen, Android 9.0, 10,200 mAh battery) unifying 16-ch RC (12 ms), bidirectional MAVLink, and 1080p@60fps FPV (~180 ms)',
          'On-screen OSD telemetry displaying AGL altitude, GPS, heading, and battery',
        ],
      },
      {
        title: 'Isolated Environmental Sensor Pipeline',
        description: 'Custom PCB with an ESP32-C3 Super Mini microcontroller polling atmospheric data with zero flight-control authority.',
        points: [
          'Polls SmartElex BME680 over I²C (temperature, humidity, pressure, gas resistance)',
          'Logs timestamped CSVs to MicroSD over SPI',
          'Streams NAMED_VALUE_FLOAT MAVLink packets over Pixhawk TELEM2 UART',
        ],
      },
      {
        title: 'Ground Control & Science Mission',
        description: 'QGroundControl / Mission Planner telemetry panels and structured post-flight science deliverables.',
        points: [
          'Custom panels displaying AGL altitude, WGS 84 coordinates, battery, RF link, and BME680 data',
          'Structured CSV logs and WGS 84 geotagged imagery at 10, 15, and 20 ft AGL zones',
          'Supports the 5-minute post-mission presentation within the 15-minute prep window',
        ],
      },
    ],
  },
};

const PEGASUS_SYSTEM_KEYS = Object.keys(PEGASUS_SYSTEMS);

export default function Isdc() {
  const [year, setYear] = useState(() => {
    const match = window.location.pathname.match(/^\/isdc\/(2026|2027)\/?$/);
    return match ? Number(match[1]) : 2026;
  });
  const [activeSystem, setActiveSystem] = useState('mechanical');
  const yearsRef = useRef(null);
  const skipScrollRef = useRef(false);
  const system = VALKYRIE_SYSTEMS[activeSystem];
  const pegasusSystem = PEGASUS_SYSTEMS[activeSystem];

  useEffect(() => {
    const scrollToYears = () => {
      setTimeout(() => {
        const el = yearsRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 && rect.width === 0) return;
        const y = Math.max(0, rect.top + window.scrollY - 96);
        window.scrollTo({ top: y, behavior: 'smooth' });
      }, 100);
    };
    const syncYear = () => {
      const match = window.location.pathname.match(/^\/isdc\/(2026|2027)\/?$/);
      setYear(match ? Number(match[1]) : 2026);
      if (match && !skipScrollRef.current) scrollToYears();
      skipScrollRef.current = false;
    };
    if (/^\/isdc\/(2026|2027)\/?$/.test(window.location.pathname)) scrollToYears();
    window.addEventListener('popstate', syncYear);
    window.addEventListener('routechange', syncYear);
    return () => {
      window.removeEventListener('popstate', syncYear);
      window.removeEventListener('routechange', syncYear);
    };
  }, []);

  const selectYear = (nextYear) => {
    setYear(nextYear);
    const nextPath = `/isdc/${nextYear}`;
    if (window.location.pathname !== nextPath) {
      skipScrollRef.current = true;
      navigate(nextPath);
    }
  };

  return (
    <section id="isdc" className="site-page solo">
<a className="solo-back mono" href="/">← Home</a>
 <section className="spros-about" aria-labelledby="spros-title">
  <img src={sprosLogo} alt="Space Robotics Society logo" />
  <div className="spros-about-copy">
   <div className="mono">ABOUT SPoRS</div>
   <h2 id="spros-title">Space Robotics Society</h2>
   <p><strong>Space Robotics Society (SPROS)</strong> is a leading international organisation dedicated to advancing space technology and allied fields for a better, open, limitless and developed future. Through initiatives like the International Rover Challenge (IRC) and the International Space Drone Challenge (ISDC), SPROS brings together student teams, researchers and professionals who are building the next generation of space robots and autonomous systems.</p>
   <a className="page-cta" href="https://www.spaceroboticssociety.org" target="_blank" rel="noopener noreferrer" style={{ marginTop: 18 }}>spaceroboticssociety.org ↗</a>
  </div>
 </section>
<div className="page-head">
 <div className="mono">ISDC</div>
 <h1>International<br />Space Drone Challenge.</h1>
 <p>A global competition pushing the limits of fully autonomous aerial systems in space-inspired environments.</p>
</div>
 <section className="isdc-about" aria-labelledby="isdc-about-title">
  <div className="mono">ABOUT ISDC</div>
  <p>ISDC is a space robotics engineering competition that challenges university teams to conceptualise, design, develop and operate autonomous flying systems for space-inspired missions. Teams are scored on how well their drone can interpret the mission profile, navigate complex environments, avoid hazards and complete tasks with minimal human intervention. The challenge focuses on guidance, navigation and control, perception, systems engineering and mission reliability. It is a realistic testbed for the kind of aerial platforms that could one day support planetary exploration, infrastructure inspection or logistics in off-world environments.</p>
 </section>
 <div className="ach-filter isdc-years" ref={yearsRef} role="group" aria-label="Choose an ISDC year">
  <button type="button" className={year === 2026 ? 'on' : ''} aria-pressed={year === 2026} onClick={() => selectYear(2026)}>2026</button>
  <button type="button" className={year === 2027 ? 'on' : ''} aria-pressed={year === 2027} onClick={() => selectYear(2027)}>2027</button>
 </div>
 {year === 2026 && (
  <section className="isdc-season" aria-label="ISDC 2026">
 <section className="ugvc-event" aria-labelledby="isdc-event-title">
  <div className="ugvc-event-copy">
   <div className="mono">COMPETITION · ISDC 2026</div>
   <h2 id="isdc-event-title">Aerial robotics for the next frontier.</h2>
   <p>The International Space Drone Challenge (ISDC) is part of International Space Robotics Week, organized by the Space Robotics Society (SPROS). The 2026 competition took place from <strong>31 January – 2 February 2026</strong> at Manipal Institute of Technology, Manipal, Karnataka, India. It brought together university teams to develop astronaut-assistive aerial robotic systems for space-inspired missions.</p>
   <p>For ISDC 2026, UGV-DTU developed <strong>Valkyrie</strong>, a pilot-controlled aerial robotics platform designed for environmental sensing, scientific imaging, and payload deployment. Led by Team Captain <strong>Vedant Singh</strong>, the project integrated a Pixhawk flight controller, Raspberry Pi companion computer, environmental sensors, and a custom ground control system. The design followed the competition’s manual-control requirements, with a dedicated pilot-and-spotter safety system.</p>
  </div>
  <div className="ugvc-event-facts" aria-label="Competition details">
   <div className="ugvc-fact"><span className="mono">DATES</span><strong>31 January – 2 February 2026</strong></div>
   <div className="ugvc-fact"><span className="mono">LOCATION</span><strong>Udupi, Karnataka, India</strong></div>
   <div className="ugvc-fact"><span className="mono">EVENT</span><strong>International Space Drone Challenge 2026</strong></div>
   <div className="ugvc-fact"><span className="mono">TEAM CAPTAIN</span><strong>Vedant Singh</strong></div>
  </div>
 </section>
 <section className="isdc-intro" aria-labelledby="isdc-valkyrie-title">
  <img src="/isdc-valkyrie.png" alt="Valkyrie quadcopter, UGV-DTU’s aerial platform for the International Space Drone Challenge" />
  <div className="isdc-intro-copy">
   <h2 id="isdc-valkyrie-title">Valkyrie</h2>
   <p><strong>Valkyrie</strong> is UGV-DTU’s aerial platform for the International Space Drone Challenge (ISDC). It combines environmental sensors and vision systems for flight monitoring and data transmission in GPS-denied, space-inspired course environments.</p>
   <p>Valkyrie is currently piloted manually. Its sensors and cameras support environmental monitoring, navigation and post-flight review.</p>
  </div>
 </section>
  <section className="ugvc-systems" aria-labelledby="valkyrie-systems-title">
   <div className="ugvc-section-head">
    <div>
     <div className="mono">VALKYRIE · SYSTEMS OVERVIEW</div>
     <h2 id="valkyrie-systems-title">Built as a complete system.</h2>
     <p>Explore Valkyrie’s mechanical, electrical, and software capabilities.</p>
    </div>
    <div className="ach-filter ugvc-tabs" role="group" aria-label="Valkyrie department details">
     {VALKYRIE_SYSTEM_KEYS.map((key) => (
      <button
       key={key}
       type="button"
       className={activeSystem === key ? 'on' : ''}
       aria-pressed={activeSystem === key}
       onClick={() => setActiveSystem(key)}
      >
       {VALKYRIE_SYSTEMS[key].label}
      </button>
     ))}
    </div>
   </div>
   <div className="ugvc-system-panel" key={activeSystem}>
    <div className="ugvc-system-intro">
     <h3>{system.title}</h3>
     <p>{system.summary}</p>
    </div>
    <div className="ugvc-feature-grid">
     {system.features.map((feature) => (
      <article className="ugvc-feature-card" key={feature.title}>
       <h4>{feature.title}</h4>
       <p>{feature.description}</p>
       <ul>
        {feature.points.map((point) => <li key={point}>{point}</li>)}
       </ul>
      </article>
     ))}
    </div>
   </div>
  </section>
 <section className="isdc-results" aria-labelledby="isdc-results-title">
  <div className="ugvc-section-head">
   <div>
    <div className="mono">UGV-DTU · ISDC</div>
    <h2 id="isdc-results-title">Competition highlights.</h2>
   </div>
  </div>
  <div className="page-grid">
   <article className="achievement isdc-rank"><span className="tag">ISDC · SPROS</span><div><div className="num">10</div><h3>Top 10 Global Rank</h3><p>Top ten finish at ISDC’26 (SPROS).</p></div></article>
  </div>
 </section>
  </section>
 )}
 {year === 2027 && (
  <section className="isdc-season" aria-label="ISDC 2027">
   <section className="ugvc-event" aria-labelledby="isdc-2027-event-title">
    <div className="ugvc-event-copy">
     <div className="mono">COMPETITION · ISDC 2027</div>
     <h2 id="isdc-2027-event-title">Aerial reconnaissance for Martian analogue missions.</h2>
     <p>The International Space Drone Challenge (ISDC) 2027 is organized by the Space Robotics Society (SPROS). UGV-DTU at Delhi Technological University documented its platform architecture in the System Design and Development Report (SDDR - ISDC 2027), submitted on <strong>3 December 2026</strong>.</p>
     <p>For ISDC 2027, UGV-DTU developed <strong>Pegasus</strong>, a manually controlled, sub-2 kg AUW quadcopter built for Martian analogue reconnaissance, atmospheric profiling, sensor deployment, and solar-panel dust mitigation. Led by Team Lead <strong>Narayan Mishra</strong> on a five-month schedule (September 2026 – January 2027), the platform pairs a Holybro Pixhawk 6C flight controller, dual-operator SBUS control, and an isolated ESP32-C3 environmental sensor pipeline.</p>
    </div>
    <div className="ugvc-event-facts" aria-label="Competition details">
     <div className="ugvc-fact"><span className="mono">SCHEDULE</span><strong>September 2026 – January 2027</strong></div>
     <div className="ugvc-fact"><span className="mono">SDDR SUBMISSION</span><strong>3 December 2026</strong></div>
     <div className="ugvc-fact"><span className="mono">EVENT</span><strong>International Space Drone Challenge 2027</strong></div>
     <div className="ugvc-fact"><span className="mono">TEAM LEAD</span><strong>Narayan Mishra</strong></div>
    </div>
   </section>
   <section className="isdc-intro" aria-labelledby="isdc-pegasus-title">
    <img src="/isdc-pegasus.jpg" alt="Pegasus quadcopter, UGV-DTU’s aerial platform for the International Space Drone Challenge 2027" />
    <div className="isdc-intro-copy">
     <div className="mono">AERIAL PLATFORM · ISDC 2027</div>
     <h2 id="isdc-pegasus-title">Pegasus</h2>
     <p><strong>Pegasus</strong> is UGV-DTU’s manually controlled, sub-2 kg AUW quadcopter for the International Space Drone Challenge (ISDC) 2027. It integrates an environmental sensing payload, ultra-wide-angle gimbaled FPV imaging, and a servo-actuated sensor release mechanism.</p>
     <p>Built on a foldable 650 mm carbon-fiber frame with dual-operator Pilot A / spotter override and a unified 5.8 GHz command, telemetry, and video link, Pegasus supports 10–15 minute missions up to 25 ft AGL with untethered outdoor flight testing active and full-scale outdoor mission drills planned for December 2026 – January 2027.</p>
    </div>
   </section>
   <section className="ugvc-systems" aria-labelledby="pegasus-systems-title">
    <div className="ugvc-section-head">
     <div>
      <div className="mono">PEGASUS · SYSTEMS OVERVIEW</div>
      <h2 id="pegasus-systems-title">Built as a complete system.</h2>
      <p>Explore Pegasus’s mechanical, electrical, and software capabilities.</p>
     </div>
     <div className="ach-filter ugvc-tabs" role="group" aria-label="Pegasus department details">
      {PEGASUS_SYSTEM_KEYS.map((key) => (
       <button
        key={key}
        type="button"
        className={activeSystem === key ? 'on' : ''}
        aria-pressed={activeSystem === key}
        onClick={() => setActiveSystem(key)}
       >
        {PEGASUS_SYSTEMS[key].label}
       </button>
      ))}
     </div>
    </div>
    <div className="ugvc-system-panel" key={`pegasus-${activeSystem}`}>
     <div className="ugvc-system-intro">
      <h3>{pegasusSystem.title}</h3>
      <p>{pegasusSystem.summary}</p>
     </div>
     <div className="ugvc-feature-grid">
      {pegasusSystem.features.map((feature) => (
       <article className="ugvc-feature-card" key={feature.title}>
        <h4>{feature.title}</h4>
        <p>{feature.description}</p>
        <ul>
         {feature.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
       </article>
      ))}
     </div>
    </div>
   </section>
  </section>
 )}
    </section>
  );
}
