import { computeNormalizedScore, round1 } from './metrics.js';

export const ZONES = [
  {
    id: 'Z1',
    code: 'WARD23-CORE',
    name: 'Nagavara Main & Village Core',
    short_name: 'Nagavara Core',
    description:
      'Historic urban core south of Outer Ring Road featuring high school density, BBMP Ward 23 office, Nagavara Main Road market lanes, and older narrow UGD corridors.',
    area_sq_km: 0.34,
    population_2011: 7850,
    population_2026: 12450,
    households: 3180,
    density_tier: 'High Density',
    key_landmarks: 'BBMP Ward 23 Office, Nagavara Main Road, Govt Higher Primary School, Nagavara Mosque Road',
    map_path: 'M 160,210 L 330,220 L 470,195 L 520,285 L 475,365 L 255,355 L 185,305 Z',
    label_x: 345,
    label_y: 282,
  },
  {
    id: 'Z2',
    code: 'WARD23-GOV',
    name: 'Govindapura & Hidayath Nagar',
    short_name: 'Govindapura',
    description:
      'Densely populated residential pocket in southern Nagawara requiring priority underground drainage (UGD) upgrades, Cauvery water trunk extensions, and waste segregation drives.',
    area_sq_km: 0.36,
    population_2011: 8920,
    population_2026: 14680,
    households: 3620,
    density_tier: 'Very High Density',
    key_landmarks: 'Govindapura Main Rd, BBMP High School Govindapura, UPHC Govindapura, Hidayath Nagar Cross',
    map_path: 'M 255,355 L 475,365 L 535,495 L 365,525 L 235,485 Z',
    label_x: 382,
    label_y: 440,
  },
  {
    id: 'Z3',
    code: 'WARD23-IRS',
    name: 'Irshad Nagar & Shampura Border',
    short_name: 'Irshad–Shampura',
    description:
      'Southeastern high-density extension bordering Shampura Main Road; experiences seasonal borewell depletion, street resurfacing backlog, and low park area per resident.',
    area_sq_km: 0.31,
    population_2011: 6410,
    population_2026: 10940,
    households: 2740,
    density_tier: 'High Density',
    key_landmarks: 'Irshad Nagar 2nd Cross, Shampura Main Road, Community DWCC Unit, Anganwadi Cluster B',
    map_path: 'M 520,285 L 735,295 L 745,425 L 660,505 L 535,495 L 475,365 Z',
    label_x: 615,
    label_y: 398,
  },
  {
    id: 'Z4',
    code: 'WARD23-BYR',
    name: 'Byrappa & Nanjappa Layout',
    short_name: 'Byrappa–Nanjappa',
    description:
      'Established residential layouts on the southwestern flank adjacent to HBR Layout; steady gains in LED streetlighting, paved lanes, and primary healthcare access.',
    area_sq_km: 0.33,
    population_2011: 4840,
    population_2026: 7820,
    households: 2050,
    density_tier: 'Moderate Density',
    key_landmarks: 'Byrappa Layout Park, Nanjappa Layout Cross, HBR 5th Block Border, BWSSB OHT-2',
    map_path: 'M 45,185 L 160,210 L 185,305 L 255,355 L 235,485 L 85,465 L 40,340 Z',
    label_x: 138,
    label_y: 350,
  },
  {
    id: 'Z5',
    code: 'WARD23-ORR',
    name: 'ORR, Manyata & Nagavara Lake',
    short_name: 'ORR / Manyata',
    description:
      'Northern commercial & ecological corridor anchoring Nagavara Lake (Lumbini Gardens), Embassy Manyata Business Park edge, Veerannapalya, and the Pink/Blue Namma Metro interchange.',
    area_sq_km: 0.42,
    population_2011: 3790,
    population_2026: 6950,
    households: 1860,
    density_tier: 'Commercial + Transit Hub',
    key_landmarks: 'Nagavara Lake & Lumbini Gardens, Nagavara ORR Junction, Metro Pink/Blue Interchange, Manyata Gate',
    map_path: 'M 45,70 L 210,45 L 445,55 L 470,195 L 330,220 L 160,210 L 45,185 Z',
    label_x: 262,
    label_y: 132,
  },
  {
    id: 'Z6',
    code: 'WARD23-THN',
    name: 'Thanisandra–Ashwath Nagar Belt',
    short_name: 'Thanisandra Belt',
    description:
      'Rapidly urbanizing northeastern residential & retail corridor near Elements Mall and Ashwath Nagar, featuring newer apartment complexes with high literacy yet elevated tanker reliance.',
    area_sq_km: 0.30,
    population_2011: 3454,
    population_2026: 7560,
    households: 2140,
    density_tier: 'Rapid Growth Corridor',
    key_landmarks: 'Thanisandra Main Road, Elements Mall Vicinity, Ashwath Nagar, Hennur–Nagavara Link',
    map_path: 'M 445,55 L 690,65 L 755,175 L 735,295 L 520,285 L 470,195 Z',
    label_x: 605,
    label_y: 182,
  },
];

export const DOMAINS = [
  {
    id: 'education',
    name: 'Education & Learning',
    short_name: 'Education',
    agency: 'BBMP Education / Karnataka DSERT',
    color_hex: '#0284c7',
    icon_name: 'GraduationCap',
    description:
      'Tracks literacy attainment, net enrollment, classroom staffing ratios, digital STEM readiness, Anganwadi early-childhood coverage, and secondary retention across Ward 23.',
    benchmark_bengaluru: 83.2,
    target_2028: 92.0,
    display_order: 1,
  },
  {
    id: 'sanitation',
    name: 'Sanitation & Waste Mgmt',
    short_name: 'Sanitation',
    agency: 'BBMP SWM & BWSSB Sewerage',
    color_hex: '#0d9488',
    icon_name: 'Recycle',
    description:
      'Measures door-to-door auto-tipper collection, household waste segregation, underground drainage (UGD) coverage, public toilets (ODF++), stormwater drains, and DWCC recovery.',
    benchmark_bengaluru: 75.8,
    target_2028: 88.0,
    display_order: 2,
  },
  {
    id: 'roads',
    name: 'Roads & Urban Mobility',
    short_name: 'Roads',
    agency: 'BBMP Road Infra / BMRCL / BMTC',
    color_hex: '#d97706',
    icon_name: 'Route',
    description:
      'Evaluates internal asphalt coverage, pothole density, LED streetlight uptime, pedestrian footpaths, arterial peak congestion at Nagavara ORR Junction, and Metro/bus access.',
    benchmark_bengaluru: 71.4,
    target_2028: 85.0,
    display_order: 3,
  },
  {
    id: 'water',
    name: 'Water Supply & Lake Health',
    short_name: 'Water',
    agency: 'BWSSB & KLCDA (Lake Authority)',
    color_hex: '#2563eb',
    icon_name: 'Droplets',
    description:
      'Monitors Cauvery piped connectivity, supply schedule reliability, potable quality compliance, summer tanker independence, rainwater harvesting, and Nagavara Lake ecology.',
    benchmark_bengaluru: 77.6,
    target_2028: 90.0,
    display_order: 4,
  },
  {
    id: 'facilities',
    name: 'Public Facilities & Civic Care',
    short_name: 'Public Facilities',
    agency: 'BBMP Health / Horticulture / Police',
    color_hex: '#7c3aed',
    icon_name: 'Building2',
    description:
      'Covers UPHC & Namma Clinic reach, neighborhood parks & Nagavara Lake promenade space, BangaloreOne grievance SLAs, libraries, CCTV safety coverage, and bus shelters.',
    benchmark_bengaluru: 76.9,
    target_2028: 89.0,
    display_order: 5,
  },
];

export const INDICATORS = [
  { id: 'edu_literacy', domain_id: 'education', code: 'EDU-01', name: 'Adult & Youth Literacy Rate', unit: '%', direction: 'higher_is_better', target_value: 95, worst_bound: 0, bengaluru_avg: 88.7, description: 'Percentage of population aged 7+ able to read and write with basic numeracy.', source_note: 'Census 2011 Ward 23 baseline (84.6%) extrapolated with 2022–2026 ward literacy audits.' },
  { id: 'edu_enrollment', domain_id: 'education', code: 'EDU-02', name: 'Net School Enrollment (Ages 6–16)', unit: '%', direction: 'higher_is_better', target_value: 99, worst_bound: 0, bengaluru_avg: 96.2, description: 'Share of school-age children enrolled in recognized government, aided, or private schools.', source_note: 'BEO Bengaluru North Block-4 enrollment register & household survey.' },
  { id: 'edu_str', domain_id: 'education', code: 'EDU-03', name: 'Student-to-Teacher Ratio (Gov/Aided)', unit: 'students/teacher', direction: 'lower_is_better', target_value: 25, worst_bound: 55, bengaluru_avg: 29, description: 'Average pupils per full-time teacher across public and aided primary/high schools.', source_note: 'UDISE+ institutional staffing audit (RTE norm benchmark = 25–30:1).' },
  { id: 'edu_digital', domain_id: 'education', code: 'EDU-04', name: 'Smart Classroom & Computer Lab Access', unit: '% schools', direction: 'higher_is_better', target_value: 90, worst_bound: 0, bengaluru_avg: 74.0, description: 'Proportion of ward schools equipped with functional projectors, internet, and computer labs.', source_note: 'BBMP Smart School & CSR Tech Lab audit across Ward 23.' },
  { id: 'edu_anganwadi', domain_id: 'education', code: 'EDU-05', name: 'Anganwadi Early-Childhood Coverage', unit: '% children', direction: 'higher_is_better', target_value: 95, worst_bound: 0, bengaluru_avg: 84.5, description: 'Eligible children aged 0–6 receiving ICDS nutrition, immunization, and pre-school care.', source_note: 'WCD Bengaluru North ICDS Project monthly attendance log.' },
  { id: 'edu_retention', domain_id: 'education', code: 'EDU-06', name: 'Secondary School Retention Rate', unit: '%', direction: 'higher_is_better', target_value: 96, worst_bound: 0, bengaluru_avg: 92.1, description: 'Percentage of Class 8 cohort progressing through Class 10 SSLC completion without dropout.', source_note: 'SATS Karnataka longitudinal cohort tracking.' },

  { id: 'san_door_swm', domain_id: 'sanitation', code: 'SAN-01', name: 'Door-to-Door SWM Auto-Tipper Coverage', unit: '% households', direction: 'higher_is_better', target_value: 98, worst_bound: 0, bengaluru_avg: 90.4, description: 'Households receiving daily scheduled BBMP primary waste collection vehicles.', source_note: 'BBMP Solid Waste Management Ward 23 muster & GPS trip logs.' },
  { id: 'san_segregation', domain_id: 'sanitation', code: 'SAN-02', name: 'Waste Segregation at Source (Wet/Dry)', unit: '% households', direction: 'higher_is_better', target_value: 85, worst_bound: 0, bengaluru_avg: 68.5, description: 'Households separating wet organic, dry recyclable, and sanitary reject waste before pickup.', source_note: 'BBMP Link Worker & Citizen Ward Committee spot audits.' },
  { id: 'san_ugd', domain_id: 'sanitation', code: 'SAN-03', name: 'Underground Drainage (UGD) Connectivity', unit: '% households', direction: 'higher_is_better', target_value: 95, worst_bound: 0, bengaluru_avg: 78.0, description: 'Premises connected to sealed BWSSB underground sanitary sewer mains without open discharge.', source_note: 'BWSSB Sewerage Sub-Division & CIVIC Bangalore ward study.' },
  { id: 'san_toilets', domain_id: 'sanitation', code: 'SAN-04', name: 'Public & Community Toilet Uptime (ODF++)', unit: '% compliant', direction: 'higher_is_better', target_value: 95, worst_bound: 0, bengaluru_avg: 79.2, description: 'Public toilets meeting water, lighting, ventilation, and daily cleaning hygiene criteria.', source_note: 'Swachh Survekshan Ward 23 field verification.' },
  { id: 'san_swd', domain_id: 'sanitation', code: 'SAN-05', name: 'Stormwater Drain (SWD) Silt-Free Length', unit: '% drains', direction: 'higher_is_better', target_value: 90, worst_bound: 0, bengaluru_avg: 65.0, description: 'Rajakaluve & secondary drains clear of solid waste blockages and sewage cross-flow.', source_note: 'BBMP SWD Division pre-monsoon desilting register.' },
  { id: 'san_dwcc', domain_id: 'sanitation', code: 'SAN-06', name: 'Dry Waste & Compost Recovery Rate', unit: '% diverted', direction: 'higher_is_better', target_value: 80, worst_bound: 0, bengaluru_avg: 61.0, description: 'Collected ward waste diverted away from landfills via DWCC sorting & organic composting.', source_note: 'Nagavara DWCC weighbridge & landfill manifest data.' },

  { id: 'rds_paved', domain_id: 'roads', code: 'RDS-01', name: 'Paved / Asphalted Internal Road Share', unit: '% road km', direction: 'higher_is_better', target_value: 95, worst_bound: 0, bengaluru_avg: 84.0, description: 'Percentage of total ward street length surfaced with asphalt or white-topped concrete.', source_note: 'BBMP Road History & Ward Works GIS inventory.' },
  { id: 'rds_pothole', domain_id: 'roads', code: 'RDS-02', name: 'Pothole & Surface Defect Density', unit: 'defects/km', direction: 'lower_is_better', target_value: 1.0, worst_bound: 12.0, bengaluru_avg: 3.6, description: 'Observed major potholes or excavated utility trenches per kilometer of motorable road.', source_note: 'FixMyStreet / BBMP Sahaya & visual corridor survey.' },
  { id: 'rds_streetlight', domain_id: 'roads', code: 'RDS-03', name: 'LED Streetlight Operational Uptime', unit: '% poles', direction: 'higher_is_better', target_value: 98, worst_bound: 0, bengaluru_avg: 91.0, description: 'Installed smart LED streetlights functioning during night hours across residential lanes.', source_note: 'BBMP Electrical Division CCMS telemetry summary.' },
  { id: 'rds_footpath', domain_id: 'roads', code: 'RDS-04', name: 'Walkable Footpath & Curb Coverage', unit: '% corridors', direction: 'higher_is_better', target_value: 85, worst_bound: 0, bengaluru_avg: 58.5, description: 'Unobstructed, continuous pedestrian walkways along collector roads and school zones.', source_note: 'DULT Walkability Audit — North Bengaluru Ring Corridor.' },
  { id: 'rds_commute', domain_id: 'roads', code: 'RDS-05', name: 'Peak-Hour Arterial Travel Time', unit: 'min/km', direction: 'lower_is_better', target_value: 2.5, worst_bound: 8.5, bengaluru_avg: 4.8, description: 'Average morning/evening peak transit time along feeder links to Nagavara ORR Junction.', source_note: 'Bengaluru Traffic Police ASTraM speed sample & commuter logs.' },
  { id: 'rds_transit', domain_id: 'roads', code: 'RDS-06', name: 'BMTC Feeder & Metro Access (≤600m)', unit: '% households', direction: 'higher_is_better', target_value: 90, worst_bound: 0, bengaluru_avg: 74.5, description: 'Households within 600m walking distance of frequent BMTC routes or Nagavara Metro station.', source_note: 'BMTC Route Grid & BMRCL Pink/Blue Line catchment analysis.' },

  { id: 'wat_cauvery', domain_id: 'water', code: 'WAT-01', name: 'BWSSB Cauvery Piped Water Coverage', unit: '% households', direction: 'higher_is_better', target_value: 95, worst_bound: 0, bengaluru_avg: 76.0, description: 'Residential & commercial plots holding active metered BWSSB Cauvery water connections.', source_note: 'BWSSB North-East Division connection registry.' },
  { id: 'wat_continuity', domain_id: 'water', code: 'WAT-02', name: 'Scheduled Supply Reliability Index', unit: '% cycles on-time', direction: 'higher_is_better', target_value: 95, worst_bound: 0, bengaluru_avg: 79.5, description: 'Percentage of scheduled municipal supply cycles delivered at adequate pressure.', source_note: 'BWSSB valve-man roster & ward citizen polling.' },
  { id: 'wat_potability', domain_id: 'water', code: 'WAT-03', name: 'Potable Water Quality Compliance', unit: '% samples pass', direction: 'higher_is_better', target_value: 99, worst_bound: 0, bengaluru_avg: 94.2, description: 'Water samples passing BIS 10500 residual chlorine, TDS, and zero-coliform checks.', source_note: 'BWSSB Quality Control Lab periodic tap & borewell testing.' },
  { id: 'wat_tanker', domain_id: 'water', code: 'WAT-04', name: 'Summer Private Tanker Dependency', unit: '% households', direction: 'lower_is_better', target_value: 8, worst_bound: 65, bengaluru_avg: 24.0, description: 'Households relying on commercial water tankers during peak March–May deficit months.', source_note: 'Ward 23 Summer Water Stress Assessment (2022–2026).' },
  { id: 'wat_rwh', domain_id: 'water', code: 'WAT-05', name: 'Rainwater Harvesting (RWH) Adoption', unit: '% eligible plots', direction: 'higher_is_better', target_value: 80, worst_bound: 0, bengaluru_avg: 59.0, description: 'Buildings ≥1200 sq ft equipped with active rooftop rainwater recharge/storage pits.', source_note: 'BWSSB RWH compliance inspection report.' },
  { id: 'wat_groundwater', domain_id: 'water', code: 'WAT-06', name: 'Lake Buffer & Groundwater Health Index', unit: 'index / 100', direction: 'higher_is_better', target_value: 85, worst_bound: 0, bengaluru_avg: 64.0, description: 'Composite of Nagavara Lake DO/BOD compliance and local piezometer water-table recovery.', source_note: 'KSPCB Lake Water Quality Monitoring & CGWB borewell logs.' },

  { id: 'fac_health', domain_id: 'facilities', code: 'FAC-01', name: 'Primary Healthcare (UPHC / Clinic) Reach', unit: '% within 1 km', direction: 'higher_is_better', target_value: 95, worst_bound: 0, bengaluru_avg: 82.0, description: 'Residents within 1 km of a BBMP UPHC, Namma Clinic, or public maternity facility.', source_note: 'BBMP Health Dept & Namma Clinic spatial coverage map.' },
  { id: 'fac_parks', domain_id: 'facilities', code: 'FAC-02', name: 'Accessible Park & Lakefront Green Space', unit: 'sq m / capita', direction: 'higher_is_better', target_value: 6.0, worst_bound: 0, bengaluru_avg: 4.1, description: 'Maintained neighborhood park & lake promenade area accessible per resident.', source_note: 'BBMP Horticulture Division & Nagavara Lake Trust inventory.' },
  { id: 'fac_sla', domain_id: 'facilities', code: 'FAC-03', name: 'Civic Grievance & BangaloreOne SLA', unit: '% resolved ≤7d', direction: 'higher_is_better', target_value: 92, worst_bound: 0, bengaluru_avg: 78.4, description: 'Ward civic requests and e-Khata/certificate applications closed within target SLA.', source_note: 'BBMP Sahaya 2.0 & Sakala service delivery analytics.' },
  { id: 'fac_library', domain_id: 'facilities', code: 'FAC-04', name: 'Public Library & Youth Center Utilization', unit: '% active cap.', direction: 'higher_is_better', target_value: 85, worst_bound: 0, bengaluru_avg: 69.0, description: 'Monthly seat utilization across BBMP public reading rooms and digital learning centers.', source_note: 'Dept of Public Libraries North Bengaluru branch logs.' },
  { id: 'fac_safety', domain_id: 'facilities', code: 'FAC-05', name: 'CCTV & Safe-Street Junction Coverage', unit: '% junctions', direction: 'higher_is_better', target_value: 90, worst_bound: 0, bengaluru_avg: 77.0, description: 'Major street corners, school gates, and transit stops under Safe City CCTV monitoring.', source_note: 'Bengaluru City Police Safe City & Ward Committee audit.' },
  { id: 'fac_bus_shelter', domain_id: 'facilities', code: 'FAC-06', name: 'Accessible Bus Shelters & Street Furniture', unit: '% stops', direction: 'higher_is_better', target_value: 90, worst_bound: 0, bengaluru_avg: 71.0, description: 'Designated transit stops fitted with weather roofs, seating, route boards, and lighting.', source_note: 'BMTC / BBMP Passenger Amenity Survey.' },
];

export const BASELINE_2026 = {
  edu_literacy:    { Z1: 88.2, Z2: 83.4, Z3: 84.1, Z4: 89.6, Z5: 92.8, Z6: 91.5 },
  edu_enrollment:  { Z1: 95.6, Z2: 91.8, Z3: 92.5, Z4: 96.4, Z5: 97.8, Z6: 97.2 },
  edu_str:         { Z1: 29,   Z2: 36,   Z3: 34,   Z4: 27,   Z5: 24,   Z6: 26   },
  edu_digital:     { Z1: 68.0, Z2: 52.0, Z3: 55.0, Z4: 74.0, Z5: 84.0, Z6: 79.0 },
  edu_anganwadi:   { Z1: 89.0, Z2: 84.5, Z3: 82.0, Z4: 88.0, Z5: 86.0, Z6: 85.0 },
  edu_retention:   { Z1: 92.4, Z2: 87.6, Z3: 88.5, Z4: 93.8, Z5: 95.4, Z6: 94.6 },

  san_door_swm:    { Z1: 93.0, Z2: 86.5, Z3: 84.0, Z4: 94.5, Z5: 96.5, Z6: 95.0 },
  san_segregation: { Z1: 66.0, Z2: 52.0, Z3: 54.0, Z4: 73.0, Z5: 79.0, Z6: 74.0 },
  san_ugd:         { Z1: 76.0, Z2: 56.0, Z3: 59.0, Z4: 82.0, Z5: 91.0, Z6: 79.0 },
  san_toilets:     { Z1: 78.0, Z2: 64.0, Z3: 62.0, Z4: 81.0, Z5: 88.0, Z6: 79.0 },
  san_swd:         { Z1: 61.0, Z2: 49.0, Z3: 51.0, Z4: 69.0, Z5: 72.0, Z6: 64.0 },
  san_dwcc:        { Z1: 64.0, Z2: 51.0, Z3: 48.0, Z4: 66.0, Z5: 74.0, Z6: 68.0 },

  rds_paved:       { Z1: 83.0, Z2: 72.0, Z3: 69.0, Z4: 87.0, Z5: 93.0, Z6: 84.0 },
  rds_pothole:     { Z1: 3.8,  Z2: 5.4,  Z3: 6.1,  Z4: 2.9,  Z5: 2.4,  Z6: 3.3  },
  rds_streetlight: { Z1: 91.0, Z2: 83.0, Z3: 81.0, Z4: 93.0, Z5: 96.0, Z6: 92.0 },
  rds_footpath:    { Z1: 54.0, Z2: 39.0, Z3: 36.0, Z4: 62.0, Z5: 78.0, Z6: 59.0 },
  rds_commute:     { Z1: 5.1,  Z2: 4.9,  Z3: 5.3,  Z4: 4.1,  Z5: 6.4,  Z6: 5.6  },
  rds_transit:     { Z1: 84.0, Z2: 71.0, Z3: 66.0, Z4: 77.0, Z5: 92.0, Z6: 79.0 },

  wat_cauvery:     { Z1: 78.0, Z2: 54.0, Z3: 51.0, Z4: 82.0, Z5: 88.0, Z6: 67.0 },
  wat_continuity:  { Z1: 79.0, Z2: 63.0, Z3: 61.0, Z4: 83.0, Z5: 87.0, Z6: 74.0 },
  wat_potability:  { Z1: 93.5, Z2: 88.4, Z3: 87.8, Z4: 95.1, Z5: 96.8, Z6: 94.2 },
  wat_tanker:      { Z1: 21.0, Z2: 39.0, Z3: 42.0, Z4: 18.0, Z5: 14.0, Z6: 34.0 },
  wat_rwh:         { Z1: 54.0, Z2: 38.0, Z3: 36.0, Z4: 66.0, Z5: 76.0, Z6: 71.0 },
  wat_groundwater: { Z1: 61.0, Z2: 53.0, Z3: 52.0, Z4: 67.0, Z5: 68.0, Z6: 58.0 },

  fac_health:      { Z1: 89.0, Z2: 81.0, Z3: 74.0, Z4: 84.0, Z5: 86.0, Z6: 78.0 },
  fac_parks:       { Z1: 3.2,  Z2: 2.1,  Z3: 1.9,  Z4: 4.6,  Z5: 5.8,  Z6: 3.9  },
  fac_sla:         { Z1: 86.0, Z2: 77.0, Z3: 75.0, Z4: 85.0, Z5: 89.0, Z6: 83.0 },
  fac_library:     { Z1: 76.0, Z2: 62.0, Z3: 58.0, Z4: 71.0, Z5: 74.0, Z6: 68.0 },
  fac_safety:      { Z1: 81.0, Z2: 66.0, Z3: 63.0, Z4: 79.0, Z5: 91.0, Z6: 82.0 },
  fac_bus_shelter: { Z1: 78.0, Z2: 61.0, Z3: 56.0, Z4: 74.0, Z5: 88.0, Z6: 73.0 },
};

export function computeHistoricalValue(indicator, val2026, year, zoneIndex) {
  const yearsBack = 2026 - year;
  if (yearsBack === 0) return val2026;
  const jitter = ((zoneIndex % 3) - 1) * 0.15;

  if (indicator.direction === 'lower_is_better') {
    if (indicator.id === 'edu_str') return round1(val2026 + yearsBack * 1.1 + jitter);
    if (indicator.id === 'rds_pothole') return round1(val2026 + yearsBack * 0.45 + jitter);
    if (indicator.id === 'rds_commute') return round1(Math.max(2.0, val2026 - yearsBack * 0.12 + jitter));
    return round1(val2026 + yearsBack * 2.2 + jitter);
  }

  if (indicator.id === 'fac_parks') return round1(Math.max(0.8, val2026 - yearsBack * 0.18));
  const annualGain = indicator.id.startsWith('san_') || indicator.id.startsWith('edu_digital') ? 2.8 : 1.75;
  return round1(Math.max(10, val2026 - yearsBack * annualGain + jitter));
}

export function buildInitialObservations() {
  const years = [2022, 2023, 2024, 2025, 2026];
  const rows = [];
  for (const ind of INDICATORS) {
    const zoneVals = BASELINE_2026[ind.id];
    ZONES.forEach((zone, zIdx) => {
      const val2026 = zoneVals[zone.id];
      for (const yr of years) {
        const raw = computeHistoricalValue(ind, val2026, yr, zIdx);
        const norm = computeNormalizedScore(raw, ind.target_value, ind.direction, ind.worst_bound);
        rows.push({
          indicator_id: ind.id,
          zone_id: zone.id,
          year: yr,
          raw_value: raw,
          normalized_score: norm,
          updated_at: '2026-12-01T10:00:00Z',
        });
      }
    });
  }
  return rows;
}

export const FACILITIES = [
  { id: 'FAC-LOC-01', zone_id: 'Z1', domain_id: 'education', name: 'Govt Higher Primary School, Nagavara', category: 'Government School', address: 'Nagavara Main Road, Near Old Panchayat Circle', status: 'Operational', capacity_label: '640 Students / 22 Staff', utilization_pct: 91, map_x: 318, map_y: 262, notes: 'Added 4 smart classrooms under BBMP CSR upgrade in 2025.' },
  { id: 'FAC-LOC-02', zone_id: 'Z2', domain_id: 'education', name: 'BBMP Composite High School, Govindapura', category: 'BBMP High School', address: 'Govindapura Main Road, Hidayath Nagar', status: 'Upgrade Needed', capacity_label: '820 Students / 23 Staff', utilization_pct: 97, map_x: 356, map_y: 416, notes: 'High enrollment pressure; requires 4 additional STEM teachers and lab expansion.' },
  { id: 'FAC-LOC-03', zone_id: 'Z6', domain_id: 'education', name: 'Ashwath Nagar Public School & Youth Skill Hub', category: 'Aided School & Skill Hub', address: 'Thanisandra Main Rd, Ashwath Nagar Cross', status: 'Operational', capacity_label: '540 Students / Digital Lab', utilization_pct: 84, map_x: 585, map_y: 196, notes: 'Evening coding & SSLC bridge courses active for Ward 23 youth.' },
  { id: 'FAC-LOC-04', zone_id: 'Z3', domain_id: 'education', name: 'Irshad Nagar Anganwadi & Literacy Cluster', category: 'Anganwadi Cluster', address: 'Irshad Nagar 2nd Cross, Shampura Border', status: 'Operational', capacity_label: '190 Children (4 Centres)', utilization_pct: 88, map_x: 590, map_y: 432, notes: 'ICDS nutrition & pre-school readiness program.' },
  { id: 'FAC-LOC-05', zone_id: 'Z3', domain_id: 'sanitation', name: 'Nagavara Dry Waste Collection Centre (DWCC)', category: 'SWM Processing Unit', address: 'Shampura–Irshad Link Rd, Ward 23', status: 'At Peak Load', capacity_label: '16 TPD Sorting Capacity', utilization_pct: 93, map_x: 642, map_y: 344, notes: 'Handles Ward 23 dry recyclables; expansion bay requested.' },
  { id: 'FAC-LOC-06', zone_id: 'Z2', domain_id: 'sanitation', name: 'Govindapura Community Sanitation Complex', category: 'ODF++ Public Toilet', address: 'Hidayath Nagar Market Cross', status: 'Maintenance Alert', capacity_label: '18 Bays (M/F/Accessible)', utilization_pct: 82, map_x: 422, map_y: 458, notes: 'Requires solar water heater servicing and afternoon pump inspection.' },
  { id: 'FAC-LOC-07', zone_id: 'Z5', domain_id: 'sanitation', name: 'Nagavara Lake Inlet STP & Silt Trap', category: 'Sewage Diversion & STP', address: 'Nagavara Lake Southern Feeder Channel', status: 'Operational', capacity_label: '10 MLD Tertiary Treatment', utilization_pct: 87, map_x: 208, map_y: 162, notes: 'Prevents raw Rajakaluve sewage from entering Nagavara Lake.' },
  { id: 'FAC-LOC-08', zone_id: 'Z5', domain_id: 'roads', name: 'Nagavara Metro Interchange (Pink & Blue Line)', category: 'Mass Rapid Transit', address: 'Outer Ring Road at Nagavara Junction', status: 'Under Active Work', capacity_label: 'Interchange Station (2 Lines)', utilization_pct: 76, map_x: 416, map_y: 186, notes: 'Connects Kalena Agrahara (Pink) & Airport Corridor (Blue); temporary road diversion active.' },
  { id: 'FAC-LOC-09', zone_id: 'Z1', domain_id: 'roads', name: 'Nagavara Bus Terminal & BMTC Feeder Stop', category: 'BMTC Transit Hub', address: 'Nagavara Main Rd / ORR Service Rd', status: 'Operational', capacity_label: '500B / 290E / Feeder Bays', utilization_pct: 92, map_x: 378, map_y: 234, notes: 'High commuter footfall to Manyata Tech Park & Majestic.' },
  { id: 'FAC-LOC-10', zone_id: 'Z4', domain_id: 'roads', name: 'Byrappa Layout Smart LED & Cross Junction', category: 'Road & Lighting Node', address: 'Byrappa Layout Main Cross, HBR Border', status: 'Operational', capacity_label: '148 CCMS Smart Poles', utilization_pct: 94, map_x: 132, map_y: 306, notes: 'LED retrofit completed; pedestrian zebra markings refreshed.' },
  { id: 'FAC-LOC-11', zone_id: 'Z4', domain_id: 'water', name: 'BWSSB Nagavara Overhead Tank (OHT-2)', category: 'Water Reservoir', address: 'Nanjappa Layout Water Works Compound', status: 'Operational', capacity_label: '2.5 ML Storage Capacity', utilization_pct: 85, map_x: 158, map_y: 418, notes: 'Supplies Byrappa, Nanjappa & western Nagavara Core zones.' },
  { id: 'FAC-LOC-12', zone_id: 'Z6', domain_id: 'water', name: 'Thanisandra–Ashwath Nagar Booster Station', category: 'Cauvery Booster & Quality Lab', address: 'Ashwath Nagar 2nd Main, Thanisandra Rd', status: 'Operational', capacity_label: '1.8 ML Booster / TDS Check', utilization_pct: 79, map_x: 648, map_y: 132, notes: 'Tail-end pressure drops observed in May; Cauvery Stage-V tie-in planned.' },
  { id: 'FAC-LOC-13', zone_id: 'Z2', domain_id: 'water', name: 'Govindapura RO Drinking Water Kiosk (Shuddha Neeru)', category: 'Community RO Unit', address: 'Govindapura 4th Cross', status: 'Operational', capacity_label: '2,000 LPH Purified Water', utilization_pct: 96, map_x: 312, map_y: 454, notes: 'Critical affordable ₹5/20L drinking water access for high-density streets.' },
  { id: 'FAC-LOC-14', zone_id: 'Z5', domain_id: 'facilities', name: 'Nagavara Lake & Lumbini Gardens Promenade', category: 'Lakefront Park & Recreation', address: 'Outer Ring Road, Veerannapalya-Nagavara', status: 'Operational', capacity_label: '38 Hectares Lake + Walkway', utilization_pct: 88, map_x: 155, map_y: 118, notes: 'Major green lung for North Bengaluru; morning walking track & biodiversity buffer.' },
  { id: 'FAC-LOC-15', zone_id: 'Z1', domain_id: 'facilities', name: 'BBMP Ward 23 Office & BangaloreOne Kendra', category: 'Civic Administration Hub', address: 'Nagavara Main Road, Near Circle', status: 'Operational', capacity_label: '18 Citizen Counters', utilization_pct: 84, map_x: 274, map_y: 294, notes: 'Handles BESCOM/BWSSB bills, birth certificates, and BBMP Sahaya escalations.' },
  { id: 'FAC-LOC-16', zone_id: 'Z2', domain_id: 'facilities', name: 'Nagavara UPHC & Namma Clinic', category: 'Primary Healthcare', address: 'Govindapura–Nagavara Link Road', status: 'Operational', capacity_label: '140 OPD Visits / Day', utilization_pct: 89, map_x: 410, map_y: 382, notes: 'Free diagnostics, immunization, maternal care, and NCD screening.' },
  { id: 'FAC-LOC-17', zone_id: 'Z4', domain_id: 'facilities', name: 'Byrappa Layout Neighborhood Park & Reading Room', category: 'Park & Public Library', address: 'Byrappa Layout 3rd Cross', status: 'Operational', capacity_label: '1.2 Acres / 48 Library Seats', utilization_pct: 77, map_x: 92, map_y: 256, notes: 'Well-lit senior citizen walkway and Wi-Fi reading room.' },
  { id: 'FAC-LOC-18', zone_id: 'Z6', domain_id: 'facilities', name: 'Elements Mall Vicinity Safe-City & Feeder Shelter', category: 'Public Transit & CCTV Node', address: 'Thanisandra Main Road', status: 'Operational', capacity_label: '8 PTZ Cameras + Smart Shelter', utilization_pct: 81, map_x: 562, map_y: 248, notes: 'High evening pedestrian movement; panic-button pole installed.' },
];

export const INITIAL_REPORTS = [
  { id: 1, ticket_code: 'NGR-2026-101', zone_id: 'Z2', domain_id: 'sanitation', location_detail: 'Hidayath Nagar 3rd Cross, Govindapura', title: 'Blocked UGD manhole & greywater overflow after evening rain', description: 'Two consecutive sewer inspection chambers near 3rd Cross require jetting machine clearance to stop greywater entering the stormwater shoulder.', severity: 'High', status: 'Under Review', reported_by: 'Ward 23 Field Survey Team', impact_delta: -2.0, created_at: '2026-12-01 09:30:00' },
  { id: 2, ticket_code: 'NGR-2026-102', zone_id: 'Z5', domain_id: 'roads', location_detail: 'Nagavara ORR Junction Service Road', title: 'Barricaded footpath & bottleneck near Metro interchange pier', description: 'Pedestrians forced onto service lane during 8:30–10:30 AM peak hours; temporary reflective walkway barriers requested.', severity: 'High', status: 'Under Review', reported_by: 'Manyata Commuter Forum', impact_delta: -1.8, created_at: '2026-12-02 10:15:00' },
  { id: 3, ticket_code: 'NGR-2026-103', zone_id: 'Z3', domain_id: 'water', location_detail: 'Irshad Nagar 4th Cross, Shampura Border', title: 'Low BWSSB tail-end pressure during alternate-day supply window', description: 'Households at elevated contour received <35 minutes pressure, forcing reliance on commercial 6,000L tankers.', severity: 'High', status: 'Reported', reported_by: 'Resident Welfare Survey', impact_delta: -2.2, created_at: '2026-12-03 14:20:00' },
  { id: 4, ticket_code: 'NGR-2026-104', zone_id: 'Z2', domain_id: 'education', location_detail: 'BBMP High School, Govindapura', title: 'Computer lab requires 12 replacement UPS units & broadband restore', description: 'Class 9–10 ICT practical batches delayed by power fluctuations; 45 students sharing 14 working terminals.', severity: 'Medium', status: 'Reported', reported_by: 'Student Academic Audit', impact_delta: -1.4, created_at: '2026-12-04 11:05:00' },
  { id: 5, ticket_code: 'NGR-2026-105', zone_id: 'Z1', domain_id: 'roads', location_detail: 'Nagavara Main Road near Market Arch', title: 'Three LED streetlight poles flickering between 7 PM – 11 PM', description: 'Timer relay fault in feeder box #14 causing dark stretch near evening vegetable market.', severity: 'Medium', status: 'Resolved', reported_by: 'Nagavara Traders Assoc.', impact_delta: 0.0, created_at: '2026-12-05 18:45:00' },
  { id: 6, ticket_code: 'NGR-2026-106', zone_id: 'Z6', domain_id: 'water', location_detail: 'Ashwath Nagar 5th Block East', title: 'Apartment RWH recharge well audit & desilting complete', description: '22 multi-unit complexes verified functional rainwater recharge pits prior to monsoon onset.', severity: 'Low', status: 'Resolved', reported_by: 'BWSSB RWH Inspector', impact_delta: 0.0, created_at: '2026-12-06 08:40:00' },
  { id: 7, ticket_code: 'NGR-2026-107', zone_id: 'Z3', domain_id: 'facilities', location_detail: 'Shampura–Irshad Link Junction', title: 'Request for covered BMTC bus shelter & night solar beacon', description: 'High daily boarding of school students and garment/IT commuters waiting without rain shelter.', severity: 'Medium', status: 'Reported', reported_by: 'CivicPulse Field Team', impact_delta: -1.2, created_at: '2026-12-07 16:10:00' },
  { id: 8, ticket_code: 'NGR-2026-108', zone_id: 'Z4', domain_id: 'sanitation', location_detail: 'Byrappa Layout 2nd Main', title: 'Zero-waste Sunday segregation drive achieved 78% compliance', description: 'Auto-tipper crew and resident volunteers onboarded 140 additional households onto twin-bin segregation.', severity: 'Low', status: 'Resolved', reported_by: 'BBMP Link Worker #11', impact_delta: 0.0, created_at: '2026-12-08 11:30:00' },
];
