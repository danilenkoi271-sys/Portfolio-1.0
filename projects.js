// Project content, carried over unchanged from the original portfolio.
const A = 'assets/';
window.PROJECTS = [
  {
    id: 'mgse', index: '01', tag: 'Structures // Test',
    title: 'Cubesat Mechanical Ground Support Equipment', subtitle: 'Static load test',
    note: 'Test designed, performed and verified independently',
    summary: 'Designed the alignment plate that bolts the cubesat engineering development unit to its mechanical ground support equipment, then wrote and ran the static load test around it — loaded to 20 kg, a 2x safety factor.',
    metrics: [['Test load', '20 kg'], ['Safety factor', '2x'], ['Team', 'MAXWELL CubeSat']],
    stack: ['MGSE design', 'Static load test', 'Verification'],
    images: [
      [A + 'web/mgse_load_test_stand.webp', 'MGSE load test stand'],
      [A + 'web/mgse_load_test_strap_configuration.webp', 'Load test strap configuration'],
      [A + 'web/cubesat_adapter_plate_cad.webp', 'Adapter plate CAD']
    ]
  },
  {
    id: 'glider', index: '02', tag: 'Aerodynamics // MATLAB',
    title: 'Glider Design & Performance Prediction', subtitle: 'Incompressible-flow analysis',
    summary: 'Designed a glider around a single objective — maximum glide distance — then modelled its performance in MATLAB under an incompressible-flow assumption. A foam glider carrying a camera was flight tested and measured about 141 m of range against a 150 m prediction — a 6% difference.',
    metrics: [['Estimated weight', '4.56 N'], ['Wing planform, Sref', '0.0925 m²'], ['Wing loading, W/S', '32.34 N/m²'], ['Aspect ratio, AR', '14.88'], ['Taper ratio', '0.38'], ['LE sweep', '1.50°'], ['Wing airfoil', 'MH-45'], ['Fuselage length', '0.73 m'], ['Fineness ratio', '13.66'], ['Flight test range', '~141 m vs 150 m predicted']],
    stack: ['MATLAB', 'MH-45 airfoil', 'Performance modelling'],
    images: [
      [A + 'web/glider_launch.webp', 'Glider launch'],
      [A + 'web/glider_top_view_cad.webp', 'Top view CAD'],
      [A + 'web/glider_side_view_cad.webp', 'Side view CAD'],
      [A + 'web/glider_lift_curve.webp', 'Lift curve'],
      [A + 'web/glider_drag_breakdown.webp', 'Drag breakdown'],
      [A + 'web/glider_lift_drag_comparison.webp', 'Lift-to-drag comparison']
    ]
  },
  {
    id: 'hybrid', index: '03', tag: 'Propulsion // Test',
    title: 'Hybrid Rocket Engine Design & Testing', subtitle: 'PLA fuel / N₂O oxidiser',
    note: '75 N maximum thrust delivered',
    summary: 'Contributed injector sizing and a symmetric cylindrical fuel-grain geometry, assembled the machined hardware and ran cold-flow and hot-fire tests. Traced a cold-flow gasket leak to uneven bolt preload and fixed it with a cross-pattern tightening sequence, enabling a successful hot-fire.',
    metrics: [['Peak thrust', '75 N'], ['Fuel', 'PLA'], ['Oxidiser', 'Nitrous oxide']],
    stack: ['Hybrid propulsion', 'Test safety procedures', 'Static fire'],
    images: [
      [A + 'web/hybrid_engine_hot_fire.webp', 'Hot fire'],
      [A + 'web/hybrid_engine_thrust_results.webp', 'Thrust results'],
      [A + 'web/hybrid_engine_fuel_grain_design.webp', 'Fuel grain design'],
      [A + 'web/hybrid_engine_system_diagram.webp', 'System diagram']
    ]
  },
  {
    id: 'estes', index: '04', tag: 'Flight modelling // Instrumentation',
    title: 'Estes Rocket Flight Model', subtitle: 'Prediction vs. measured altitude',
    summary: 'Flew an Estes rocket carrying a barometric altimeter, then built an Excel altitude model and tuned it against the measured data — accurate to within 15% of the recorded altitude.',
    metrics: [['Model accuracy', 'Within 15%'], ['Instruments', 'Barometer']],
    stack: ['Excel', 'Barometric altimetry', 'Model validation'],
    images: [
      [A + 'web/estes_rocket_launch.webp', 'Estes rocket launch'],
      [A + 'web/arduino_altimeter_payload.webp', 'Arduino altimeter payload'],
      [A + 'web/flight_model_spreadsheet.webp', 'Flight model spreadsheet']
    ]
  },
  {
    id: 'gracefo', index: '05', tag: 'Orbital mechanics // MATLAB',
    title: 'GRACE-FO Orbit & Ground Station Analysis', subtitle: 'Range, visibility and ground tracks',
    summary: 'Analysed GRACE-FO satellite orbit data in MATLAB to calculate inter-satellite range and range rate, determine ground-station visibility, and visualise orbital ground tracks — converting spacecraft position data from ECEF to geodetic coordinates for geographic visualisation.',
    metrics: [['Computed', 'Range & range rate'], ['Geometry', 'Station visibility'], ['Frames', 'ECEF → geodetic']],
    stack: ['MATLAB', 'Orbit analysis', 'Ground tracks'],
    images: [
      [A + 'web/grace_fo_orbit_ground_tracks.webp', 'GRACE-FO orbit ground tracks'],
      [A + 'web/untitled.webp', 'Range, range-rate and elevation over one orbit day']
    ]
  },
  {
    id: 'l1', index: '06', tag: 'High-power rocketry // Certification',
    title: 'L1 Rocket Build & Certification', subtitle: '4,000 ft apogee, Mach 0.9',
    summary: 'Built and flew a Level 1 high-power rocket to 4,000 feet, reaching a maximum speed of Mach 0.9, and recovered it successfully to earn my certification.',
    metrics: [['Apogee', '4,000 ft'], ['Max speed', 'Mach 0.9'], ['Outcome', 'Recovered & certified']],
    stack: ['Vehicle build', 'Flight & recovery', 'L1 certification'],
    images: [
      [A + 'web/level_1_rocket_launch.webp', 'L1 rocket launch'],
      [A + 'web/level_1_rocket_on_launch_pad.webp', 'L1 rocket on the launch pad']
    ]
  }
];
