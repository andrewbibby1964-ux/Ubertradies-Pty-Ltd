-- Sample/demo marketplace data. All businesses, jobs, ABNs and licence numbers are fictional.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000001', 'admin@ubertradies.example', 'locked', 'Andrew Bibby', 'admin', null, 'Sydney', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000002', 'demo.customer@ubertradies.example', 'locked', 'Alex Chen (Demo Customer)', 'customer', '0400 000 002', 'Bondi', 'Sydney', true),
  ('00000000-0000-4000-8000-000000000003', 'demo.tradie@ubertradies.example', 'locked', 'Sam Rivera (Demo Tradie)', 'tradie', '0400 000 003', 'Parramatta', 'Sydney', true),
  ('00000000-0000-4000-8000-000000000010', 'priya.sample@ubertradies.example', 'locked', 'Priya Nand (Sample Customer)', 'customer', '0400 000 010', 'Gosford', 'Central Coast', false),
  ('00000000-0000-4000-8000-000000000011', 'liam.sample@ubertradies.example', 'locked', 'Liam Okafor (Sample Customer)', 'customer', '0400 000 011', 'Newcastle', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000012', 'mei.sample@ubertradies.example', 'locked', 'Mei Tan (Sample Customer)', 'customer', '0400 000 012', 'Chatswood', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000101', 'harbour.spark@ubertradies.example', 'locked', 'Jordan Blake', 'tradie', '0400 000 101', 'Surry Hills', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000102', 'coastline.plumbing@ubertradies.example', 'locked', 'Riley Nguyen', 'tradie', '0400 000 102', 'Terrigal', 'Central Coast', false),
  ('00000000-0000-4000-8000-000000000103', 'hunter.carpentry@ubertradies.example', 'locked', 'Casey Walsh', 'tradie', '0400 000 103', 'Hamilton', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000104', 'blue.landscapes@ubertradies.example', 'locked', 'Morgan Ellis', 'tradie', '0400 000 104', 'Penrith', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000105', 'northern.roofing@ubertradies.example', 'locked', 'Taylor Singh', 'tradie', '0400 000 105', 'Dee Why', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000106', 'parramatta.paint@ubertradies.example', 'locked', 'Asha Kapoor', 'tradie', '0400 000 106', 'Parramatta', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000107', 'illawarra.hvac@ubertradies.example', 'locked', 'Noah Fraser', 'tradie', '0400 000 107', 'Wollongong', 'Wider NSW', false),
  ('00000000-0000-4000-8000-000000000108', 'coast.solar@ubertradies.example', 'locked', 'Elena Rossi', 'tradie', '0400 000 108', 'Wyong', 'Central Coast', false),
  ('00000000-0000-4000-8000-000000000109', 'newcastle.civil@ubertradies.example', 'locked', 'Ben Carter', 'tradie', '0400 000 109', 'Mayfield', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000110', 'sydney.building@ubertradies.example', 'locked', 'Hannah Cole', 'tradie', '0400 000 110', 'Marrickville', 'Sydney', false),
  ('00000000-0000-4000-8000-000000000111', 'gosford.pools@ubertradies.example', 'locked', 'Owen Hart', 'tradie', '0400 000 111', 'Gosford', 'Central Coast', false),
  ('00000000-0000-4000-8000-000000000112', 'macquarie.electrical@ubertradies.example', 'locked', 'Sienna Brooks', 'tradie', '0400 000 112', 'Charlestown', 'Newcastle', false),
  ('00000000-0000-4000-8000-000000000113', 'melbourne.plumbing@ubertradies.example', 'locked', 'Luca Moretti', 'tradie', '0400 000 113', 'Brunswick', 'Melbourne', false),
  ('00000000-0000-4000-8000-000000000114', 'brisbane.carpentry@ubertradies.example', 'locked', 'Jade Wilson', 'tradie', '0400 000 114', 'West End', 'Brisbane', false),
  ('00000000-0000-4000-8000-000000000115', 'auckland.electrical@ubertradies.example', 'locked', 'Aroha Ngata', 'tradie', '0400 000 115', 'Ponsonby', 'Auckland', false),
  ('00000000-0000-4000-8000-000000000116', 'london.plumbing@ubertradies.example', 'locked', 'Amelia Grant', 'tradie', '0400 000 116', 'Hackney', 'London', false),
  ('00000000-0000-4000-8000-000000000117', 'singapore.hvac@ubertradies.example', 'locked', 'Wei Lin', 'tradie', '0400 000 117', 'Tiong Bahru', 'Singapore', false),
  ('00000000-0000-4000-8000-000000000118', 'dubai.solar@ubertradies.example', 'locked', 'Farid Rahman', 'tradie', '0400 000 118', 'Jumeirah', 'Dubai', false),
  ('00000000-0000-4000-8000-000000000119', 'perth.roofing@ubertradies.example', 'locked', 'Chris Nolan', 'tradie', '0400 000 119', 'Fremantle', 'Perth', false),
  ('00000000-0000-4000-8000-000000000120', 'adelaide.paint@ubertradies.example', 'locked', 'Sofia Alvarez', 'tradie', '0400 000 120', 'Norwood', 'Adelaide', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000003', 'Sample — Demo Electrical Co', 'Demo tradie profile for marketplace testing. Residential electrical, switchboard upgrades and lighting across Greater Sydney.', 95, 130, 80, '00 000 000 201', 'SAMPLE-NSW-EL-201', 'Electrical contractor (sample)', 'Sample Cover AU', 'POL-SAMPLE-201', '2027-06-30', 'Documents Submitted', 'available', 4.60, 2, true, 'active', 'Sample documents uploaded for operator review.'),
  ('00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000101', 'Sample — Harbour Spark Electrical', 'Fictional Sydney electrical crew for marketplace demonstration. Switchboards, EV chargers, smoke alarms and fault finding.', 110, 145, 90, '00 000 000 202', 'SAMPLE-NSW-EL-202', 'Electrical contractor (sample)', 'Sample Cover AU', 'POL-SAMPLE-202', '2027-03-31', 'Compliance Checked', 'available', 4.90, 18, true, 'active', 'Operator recorded a sample compliance check of submitted documents. This is not a government verification.'),
  ('00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000102', 'Sample — Coastline Plumbing Co', 'Fictional Central Coast plumber. Hot water, blocked drains, bathroom renovations and leak detection.', 100, 140, 85, '00 000 000 203', 'SAMPLE-NSW-PL-203', 'Plumbing contractor (sample)', 'Sample Cover AU', 'POL-SAMPLE-203', '2027-01-15', 'Compliance Checked', 'available', 4.80, 14, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000103', 'Sample — Hunter Valley Carpentry', 'Fictional Newcastle carpentry business. Decks, pergolas, door hanging and renovation carpentry.', 85, 120, 70, '00 000 000 204', 'SAMPLE-NSW-CA-204', 'Carpentry (sample)', 'Sample Cover AU', 'POL-SAMPLE-204', '2026-12-01', 'Under Review', 'limited', 4.70, 9, true, 'active', 'Documents received; operator review in progress.'),
  ('00000000-0000-4000-8000-000000000205', '00000000-0000-4000-8000-000000000104', 'Sample — Blue Ridge Landscapes & Pools', 'Fictional western Sydney landscaping and pool structures. Retaining walls, pool surrounds and outdoor rooms.', 90, 135, 120, '00 000 000 205', 'SAMPLE-NSW-LS-205', 'Structural landscaping (sample)', 'Sample Cover AU', 'POL-SAMPLE-205', '2027-08-20', 'Compliance Checked', 'available', 4.85, 11, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000206', '00000000-0000-4000-8000-000000000105', 'Sample — Northern Beaches Roofing', 'Fictional roof restoration and leak repair listing covering Sydney northern beaches.', 95, 140, 100, '00 000 000 206', 'SAMPLE-NSW-RF-206', 'Roofing (sample)', 'Sample Cover AU', 'POL-SAMPLE-206', '2027-04-12', 'Compliance Checked', 'available', 4.75, 16, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000207', '00000000-0000-4000-8000-000000000106', 'Sample — Parramatta Paint & Finish', 'Fictional interior and exterior painting crew in Greater Sydney.', 70, 95, 0, '00 000 000 207', 'SAMPLE-NSW-PT-207', 'Painting (sample)', 'Sample Cover AU', 'POL-SAMPLE-207', '2027-02-28', 'Documents Submitted', 'available', 4.50, 7, true, 'active', 'Awaiting operator review of sample documents.'),
  ('00000000-0000-4000-8000-000000000208', '00000000-0000-4000-8000-000000000107', 'Sample — Illawarra Climate HVAC', 'Fictional HVAC installer serving Wider NSW including Wollongong and southern Sydney.', 105, 150, 95, '00 000 000 208', 'SAMPLE-NSW-HV-208', 'HVAC / ARC (sample)', 'Sample Cover AU', 'POL-SAMPLE-208', '2027-05-09', 'Compliance Checked', 'limited', 4.65, 8, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000209', '00000000-0000-4000-8000-000000000108', 'Sample — Coast Solar & Energy', 'Fictional Central Coast solar and battery installer.', 115, 155, 0, '00 000 000 209', 'SAMPLE-NSW-SO-209', 'Solar installer (sample)', 'Sample Cover AU', 'POL-SAMPLE-209', '2027-09-01', 'Under Review', 'available', 4.95, 21, true, 'active', 'Sample documents under review.'),
  ('00000000-0000-4000-8000-000000000210', '00000000-0000-4000-8000-000000000109', 'Sample — Newcastle Civil & Earthworks', 'Fictional civil crew for excavation, drainage and driveway preparation around Newcastle.', 120, 170, 150, '00 000 000 210', 'SAMPLE-NSW-CV-210', 'Civil contractor (sample)', 'Sample Cover AU', 'POL-SAMPLE-210', '2027-07-07', 'Compliance Checked', 'available', 4.55, 6, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000211', '00000000-0000-4000-8000-000000000110', 'Sample — Inner West Building Co', 'Fictional Sydney builder for kitchens, bathrooms and small extensions.', 100, 160, 0, '00 000 000 211', 'SAMPLE-NSW-BD-211', 'Builder (sample)', 'Sample Cover AU', 'POL-SAMPLE-211', '2027-11-11', 'Compliance Checked', 'booked', 4.88, 19, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000212', '00000000-0000-4000-8000-000000000111', 'Sample — Gosford Pools & Stone', 'Fictional pool renovation and stone landscaping listing on the Central Coast.', 95, 140, 110, '00 000 000 212', 'SAMPLE-NSW-PL-212', 'Pool builder (sample)', 'Sample Cover AU', 'POL-SAMPLE-212', '2027-03-03', 'Unverified', 'available', 0, 0, true, 'active', 'No documents submitted yet.'),
  ('00000000-0000-4000-8000-000000000213', '00000000-0000-4000-8000-000000000112', 'Sample — Lake Macquarie Electrical', 'Fictional Newcastle-region electrician for homes and small commercial sites.', 90, 125, 75, '00 000 000 213', 'SAMPLE-NSW-EL-213', 'Electrical contractor (sample)', 'Sample Cover AU', 'POL-SAMPLE-213', '2027-01-20', 'Compliance Checked', 'available', 4.72, 12, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000214', '00000000-0000-4000-8000-000000000113', 'Sample — Brunswick Street Plumbing', 'Fictional Melbourne plumber listed for the wider Australia catalogue.', 100, 135, 80, '00 000 000 214', 'SAMPLE-VIC-PL-214', 'Plumbing (sample)', 'Sample Cover AU', 'POL-SAMPLE-214', '2027-06-06', 'Compliance Checked', 'available', 4.60, 10, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000215', '00000000-0000-4000-8000-000000000114', 'Sample — West End Carpentry', 'Fictional Brisbane carpentry listing.', 80, 115, 65, '00 000 000 215', 'SAMPLE-QLD-CA-215', 'Carpentry (sample)', 'Sample Cover AU', 'POL-SAMPLE-215', '2027-04-04', 'Documents Submitted', 'available', 4.40, 5, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000216', '00000000-0000-4000-8000-000000000115', 'Sample — Ponsonby Electrical', 'Fictional Auckland electrical listing for the international catalogue.', 95, 130, 70, 'NZ-SAMPLE-216', 'SAMPLE-NZ-EL-216', 'Electrical (sample)', 'Sample Cover NZ', 'POL-SAMPLE-216', '2027-02-02', 'Compliance Checked', 'available', 4.80, 9, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000217', '00000000-0000-4000-8000-000000000116', 'Sample — Hackney Pipeworks', 'Fictional London plumbing listing.', 90, 125, 60, 'UK-SAMPLE-217', 'SAMPLE-UK-PL-217', 'Plumbing (sample)', 'Sample Cover UK', 'POL-SAMPLE-217', '2027-08-08', 'Under Review', 'limited', 4.55, 4, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000218', '00000000-0000-4000-8000-000000000117', 'Sample — Tiong Bahru Climate', 'Fictional Singapore HVAC listing.', 85, 120, 50, 'SG-SAMPLE-218', 'SAMPLE-SG-HV-218', 'HVAC (sample)', 'Sample Cover SG', 'POL-SAMPLE-218', '2027-10-10', 'Compliance Checked', 'available', 4.70, 7, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000219', '00000000-0000-4000-8000-000000000118', 'Sample — Jumeirah Solar Works', 'Fictional Dubai solar listing.', 100, 150, 0, 'AE-SAMPLE-219', 'SAMPLE-AE-SO-219', 'Solar (sample)', 'Sample Cover AE', 'POL-SAMPLE-219', '2027-12-12', 'Documents Submitted', 'available', 4.90, 13, true, 'active', 'Sample documents submitted.'),
  ('00000000-0000-4000-8000-000000000220', '00000000-0000-4000-8000-000000000119', 'Sample — Fremantle Roof Restorations', 'Fictional Perth roofing listing.', 90, 130, 90, '00 000 000 220', 'SAMPLE-WA-RF-220', 'Roofing (sample)', 'Sample Cover AU', 'POL-SAMPLE-220', '2027-05-05', 'Compliance Checked', 'available', 4.68, 8, true, 'active', 'Sample compliance notes only.'),
  ('00000000-0000-4000-8000-000000000221', '00000000-0000-4000-8000-000000000120', 'Sample — Norwood Painting Studio', 'Fictional Adelaide painting listing.', 65, 90, 0, '00 000 000 221', 'SAMPLE-SA-PT-221', 'Painting (sample)', 'Sample Cover AU', 'POL-SAMPLE-221', '2027-03-18', 'Unverified', 'available', 4.20, 3, true, 'active', 'No documents submitted yet.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000201', 'electrical'),
  ('00000000-0000-4000-8000-000000000202', 'electrical'),
  ('00000000-0000-4000-8000-000000000203', 'plumbing'),
  ('00000000-0000-4000-8000-000000000204', 'carpentry'),
  ('00000000-0000-4000-8000-000000000205', 'landscaping-pools'),
  ('00000000-0000-4000-8000-000000000206', 'roofing'),
  ('00000000-0000-4000-8000-000000000207', 'painting'),
  ('00000000-0000-4000-8000-000000000208', 'hvac'),
  ('00000000-0000-4000-8000-000000000209', 'solar'),
  ('00000000-0000-4000-8000-000000000210', 'civil'),
  ('00000000-0000-4000-8000-000000000211', 'building'),
  ('00000000-0000-4000-8000-000000000211', 'carpentry'),
  ('00000000-0000-4000-8000-000000000212', 'landscaping-pools'),
  ('00000000-0000-4000-8000-000000000213', 'electrical'),
  ('00000000-0000-4000-8000-000000000214', 'plumbing'),
  ('00000000-0000-4000-8000-000000000215', 'carpentry'),
  ('00000000-0000-4000-8000-000000000216', 'electrical'),
  ('00000000-0000-4000-8000-000000000217', 'plumbing'),
  ('00000000-0000-4000-8000-000000000218', 'hvac'),
  ('00000000-0000-4000-8000-000000000219', 'solar'),
  ('00000000-0000-4000-8000-000000000220', 'roofing'),
  ('00000000-0000-4000-8000-000000000221', 'painting')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb) values
  ('00000000-0000-4000-8000-000000000201', 'Sydney', 'Parramatta'),
  ('00000000-0000-4000-8000-000000000201', 'Central Coast', null),
  ('00000000-0000-4000-8000-000000000202', 'Sydney', 'Surry Hills'),
  ('00000000-0000-4000-8000-000000000202', 'Sydney', 'Bondi'),
  ('00000000-0000-4000-8000-000000000203', 'Central Coast', 'Terrigal'),
  ('00000000-0000-4000-8000-000000000203', 'Newcastle', null),
  ('00000000-0000-4000-8000-000000000204', 'Newcastle', 'Hamilton'),
  ('00000000-0000-4000-8000-000000000204', 'Central Coast', null),
  ('00000000-0000-4000-8000-000000000205', 'Sydney', 'Penrith'),
  ('00000000-0000-4000-8000-000000000205', 'Wider NSW', null),
  ('00000000-0000-4000-8000-000000000206', 'Sydney', 'Dee Why'),
  ('00000000-0000-4000-8000-000000000207', 'Sydney', 'Parramatta'),
  ('00000000-0000-4000-8000-000000000208', 'Wider NSW', 'Wollongong'),
  ('00000000-0000-4000-8000-000000000208', 'Sydney', null),
  ('00000000-0000-4000-8000-000000000209', 'Central Coast', 'Wyong'),
  ('00000000-0000-4000-8000-000000000209', 'Newcastle', null),
  ('00000000-0000-4000-8000-000000000210', 'Newcastle', 'Mayfield'),
  ('00000000-0000-4000-8000-000000000211', 'Sydney', 'Marrickville'),
  ('00000000-0000-4000-8000-000000000212', 'Central Coast', 'Gosford'),
  ('00000000-0000-4000-8000-000000000213', 'Newcastle', 'Charlestown'),
  ('00000000-0000-4000-8000-000000000214', 'Melbourne', 'Brunswick'),
  ('00000000-0000-4000-8000-000000000215', 'Brisbane', 'West End'),
  ('00000000-0000-4000-8000-000000000216', 'Auckland', 'Ponsonby'),
  ('00000000-0000-4000-8000-000000000217', 'London', 'Hackney'),
  ('00000000-0000-4000-8000-000000000218', 'Singapore', 'Tiong Bahru'),
  ('00000000-0000-4000-8000-000000000219', 'Dubai', 'Jumeirah'),
  ('00000000-0000-4000-8000-000000000220', 'Perth', 'Fremantle'),
  ('00000000-0000-4000-8000-000000000221', 'Adelaide', 'Norwood');

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample) values
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000002', 'Sample — Switchboard upgrade in Bondi', 'electrical', 'Bondi', 'Sydney', 'Sample job: replace an older switchboard, add RCD protection and label circuits for a two-storey terrace.', 1800, 3200, 'this_week', 'Quoted', null, true),
  ('00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-000000000002', 'Sample — Leaking kitchen mixer', 'plumbing', 'Bondi', 'Sydney', 'Sample job: kitchen mixer dripping overnight. Need diagnosis and repair or replacement.', 180, 450, 'urgent', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000000010', 'Sample — Deck restoration in Gosford', 'carpentry', 'Gosford', 'Central Coast', 'Sample job: sand, repair boards and re-oil a 28sqm hardwood deck.', 2200, 3800, 'flexible', 'Quoted', null, true),
  ('00000000-0000-4000-8000-000000000304', '00000000-0000-4000-8000-000000000011', 'Sample — Retaining wall repair', 'landscaping-pools', 'Newcastle', 'Newcastle', 'Sample job: rebuild a failing timber sleeper wall behind a townhouse courtyard.', 3500, 6200, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000305', '00000000-0000-4000-8000-000000000012', 'Sample — Ducted air service', 'hvac', 'Chatswood', 'Sydney', 'Sample job: annual service of a ducted system plus check of two zone motors.', 280, 520, 'flexible', 'Booked', '00000000-0000-4000-8000-000000000403', true),
  ('00000000-0000-4000-8000-000000000306', '00000000-0000-4000-8000-000000000012', 'Sample — Roof leak after storms', 'roofing', 'Chatswood', 'Sydney', 'Sample job: water staining on upstairs ceiling after heavy rain. Trace and repair.', 600, 1800, 'urgent', 'In Progress', '00000000-0000-4000-8000-000000000404', true),
  ('00000000-0000-4000-8000-000000000307', '00000000-0000-4000-8000-000000000010', 'Sample — Interior repaint of apartment', 'painting', 'Terrigal', 'Central Coast', 'Sample job: two-bedroom apartment interior repaint, walls and ceilings.', 2400, 3600, 'flexible', 'Completed', '00000000-0000-4000-8000-000000000405', true),
  ('00000000-0000-4000-8000-000000000308', '00000000-0000-4000-8000-000000000011', 'Sample — EV charger install', 'electrical', 'Hamilton', 'Newcastle', 'Sample job: install a 7kW home EV charger with dedicated circuit.', 1400, 2400, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000309', '00000000-0000-4000-8000-000000000002', 'Sample — Solar battery consult', 'solar', 'Bondi', 'Sydney', 'Sample job: assess roof and switchboard for a 10kWh battery retrofit.', 0, 0, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000310', '00000000-0000-4000-8000-000000000012', 'Sample — Driveway excavation', 'civil', 'Chatswood', 'Sydney', 'Sample job: cut and prepare a new driveway base after tree removal.', 4000, 7500, 'flexible', 'Open', null, true)
on conflict (id) do nothing;

insert into quotes (id, job_id, tradie_id, price, timeframe, scope_notes, line_items, status, is_sample) values
  ('00000000-0000-4000-8000-000000000401', '00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000202', 2650, '1 day', 'Sample quote: supply and install new switchboard, RCDs and circuit labels.', '[{"label":"Switchboard and RCDs","amount":2100},{"label":"Labour and certification paperwork (sample)","amount":550}]', 'submitted', true),
  ('00000000-0000-4000-8000-000000000402', '00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000201', 2480, '1–2 days', 'Sample quote from the demo tradie account.', '[{"label":"Switchboard upgrade","amount":1980},{"label":"After-hours attendance","amount":500}]', 'submitted', true),
  ('00000000-0000-4000-8000-000000000403', '00000000-0000-4000-8000-000000000305', '00000000-0000-4000-8000-000000000208', 390, 'Half day', 'Sample accepted quote for a ducted service.', '[{"label":"Service and filters","amount":390}]', 'accepted', true),
  ('00000000-0000-4000-8000-000000000404', '00000000-0000-4000-8000-000000000306', '00000000-0000-4000-8000-000000000206', 1250, '1 day', 'Sample in-progress roof repair.', '[{"label":"Leak trace and repair","amount":1250}]', 'accepted', true),
  ('00000000-0000-4000-8000-000000000405', '00000000-0000-4000-8000-000000000307', '00000000-0000-4000-8000-000000000207', 2980, '4 days', 'Sample completed painting job.', '[{"label":"Interior repaint","amount":2980}]', 'accepted', true),
  ('00000000-0000-4000-8000-000000000406', '00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000000204', 3100, '3 days', 'Sample deck restoration quote.', '[{"label":"Board repairs","amount":900},{"label":"Sand and oil","amount":2200}]', 'submitted', true)
on conflict (id) do nothing;

insert into messages (job_id, sender_id, tradie_user_id, body) values
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101', 'Sample message: Can you attend Thursday morning for the switchboard?'),
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000101', 'Sample reply: Thursday morning works. I will confirm access the day before.'),
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003', 'Sample message to demo tradie: Please include smoke alarm checks in the quote.');

insert into reviews (job_id, customer_id, tradie_id, rating, comment) values
  ('00000000-0000-4000-8000-000000000307', '00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000207', 5, 'Sample review: tidy work and clear communication throughout the repaint.')
on conflict (job_id) do nothing;
