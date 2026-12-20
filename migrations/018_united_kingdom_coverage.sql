-- United Kingdom starter coverage. Sample listings are fictional and labelled.
-- Existing records are preserved. Inserts are idempotent.

insert into users (id, email, password_hash, name, role, phone, suburb, region, is_demo) values
  ('00000000-0000-4000-8000-000000000031', 'edinburgh.sample@ubertradies.example', 'locked', 'Isla Murray (Sample Customer)', 'customer', '0400 000 031', 'Leith', 'Edinburgh', false),
  ('00000000-0000-4000-8000-000000000032', 'glasgow.sample@ubertradies.example', 'locked', 'Callum Fraser (Sample Customer)', 'customer', '0400 000 032', 'Finnieston', 'Glasgow', false),
  ('00000000-0000-4000-8000-000000000033', 'cardiff.sample@ubertradies.example', 'locked', 'Ffion Evans (Sample Customer)', 'customer', '0400 000 033', 'Canton', 'Cardiff', false),
  ('00000000-0000-4000-8000-000000000034', 'belfast.sample@ubertradies.example', 'locked', 'Aoife Byrne (Sample Customer)', 'customer', '0400 000 034', 'Titanic Quarter', 'Belfast', false),
  ('00000000-0000-4000-8000-000000000035', 'london.health.sample@ubertradies.example', 'locked', 'Priya Shah (Sample Customer)', 'customer', '0400 000 035', 'Shoreditch', 'London', false),
  ('00000000-0000-4000-8000-000000000177', 'edinburgh.electrical@ubertradies.example', 'locked', 'Hamish Reid', 'tradie', '0400 000 177', 'Leith', 'Edinburgh', false),
  ('00000000-0000-4000-8000-000000000178', 'glasgow.plumbing@ubertradies.example', 'locked', 'Niamh Campbell', 'tradie', '0400 000 178', 'Finnieston', 'Glasgow', false),
  ('00000000-0000-4000-8000-000000000179', 'cardiff.carpentry@ubertradies.example', 'locked', 'Owen Davies', 'tradie', '0400 000 179', 'Canton', 'Cardiff', false),
  ('00000000-0000-4000-8000-000000000180', 'belfast.hvac@ubertradies.example', 'locked', 'Maeve Quinn', 'tradie', '0400 000 180', 'Titanic Quarter', 'Belfast', false),
  ('00000000-0000-4000-8000-000000000181', 'london.teaching@ubertradies.example', 'locked', 'Amara Okonkwo', 'tradie', '0400 000 181', 'Shoreditch', 'London', false),
  ('00000000-0000-4000-8000-000000000182', 'manchester.plumbing@ubertradies.example', 'locked', 'Lewis Hart', 'tradie', '0400 000 182', 'Ancoats', 'Manchester', false),
  ('00000000-0000-4000-8000-000000000183', 'birmingham.electrical@ubertradies.example', 'locked', 'Saira Khan', 'tradie', '0400 000 183', 'Digbeth', 'Birmingham', false),
  ('00000000-0000-4000-8000-000000000184', 'london.nursing@ubertradies.example', 'locked', 'Elena Rossi', 'tradie', '0400 000 184', 'Hackney', 'London', false),
  ('00000000-0000-4000-8000-000000000185', 'edinburgh.accounting@ubertradies.example', 'locked', 'Fraser Bell', 'tradie', '0400 000 185', 'Edinburgh', 'Edinburgh', false),
  ('00000000-0000-4000-8000-000000000186', 'glasgow.building@ubertradies.example', 'locked', 'Connor Walsh', 'tradie', '0400 000 186', 'Glasgow', 'Glasgow', false),
  ('00000000-0000-4000-8000-000000000187', 'cardiff.it@ubertradies.example', 'locked', 'Rhys Morgan', 'tradie', '0400 000 187', 'Cardiff', 'Cardiff', false),
  ('00000000-0000-4000-8000-000000000188', 'belfast.painting@ubertradies.example', 'locked', 'Orla Hughes', 'tradie', '0400 000 188', 'Belfast', 'Belfast', false)
on conflict (email) do nothing;

insert into tradie_profiles (
  id, user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number, licence_type,
  insurance_provider, insurance_policy, insurance_expiry, verification_status, availability, rating_avg, review_count, is_sample, listing_status, compliance_notes
) values
  ('00000000-0000-4000-8000-000000000278', '00000000-0000-4000-8000-000000000177', 'Sample — Leith Electrical', 'Fictional Edinburgh electrician. Consumer units, lighting, and fault finding around Leith. Labelled sample listing. Not a real provider.', 55, 85, 40, 'UK-SAMPLE-278', 'SAMPLE-UK-EL-278', 'Electrical (sample)', 'Sample Cover UK', 'POL-SAMPLE-278', '2027-08-18', 'Documents Submitted', 'available', 4.35, 3, true, 'active', 'Sample documents submitted. Not a competent person scheme check.'),
  ('00000000-0000-4000-8000-000000000279', '00000000-0000-4000-8000-000000000178', 'Sample — Finnieston Plumbing', 'Fictional Glasgow plumber. Boilers, leaks, and bathroom repairs. Labelled sample listing. Not a real provider.', 50, 80, 35, 'UK-SAMPLE-279', 'SAMPLE-UK-PL-279', 'Plumbing (sample)', 'Sample Cover UK', 'POL-SAMPLE-279', '2027-05-02', 'Under Review', 'available', 4.25, 2, true, 'active', 'Sample review in progress. Not a Gas Safe Register check.'),
  ('00000000-0000-4000-8000-000000000280', '00000000-0000-4000-8000-000000000179', 'Sample — Canton Carpentry', 'Fictional Cardiff carpenter. Doors, fitted storage, and renovation carpentry. Labelled sample listing. Not a real provider.', 45, 75, 30, 'UK-SAMPLE-280', 'SAMPLE-UK-CA-280', 'Carpentry (sample)', 'Sample Cover UK', 'POL-SAMPLE-280', '2027-09-11', 'Compliance Checked', 'available', 4.50, 4, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000281', '00000000-0000-4000-8000-000000000180', 'Sample — Titanic Quarter Climate', 'Fictional Belfast HVAC listing. Boiler servicing, heat pumps, and seasonal checks. Labelled sample listing. Not a real provider.', 55, 90, 40, 'UK-SAMPLE-281', 'SAMPLE-UK-HV-281', 'HVAC (sample)', 'Sample Cover UK', 'POL-SAMPLE-281', '2027-03-28', 'Documents Submitted', 'available', 4.30, 3, true, 'active', 'Sample documents submitted. Not a Gas Safe Register check.'),
  ('00000000-0000-4000-8000-000000000282', '00000000-0000-4000-8000-000000000181', 'Sample — Shoreditch Classroom Teaching', 'Fictional London teacher listing. Classroom and supply teaching. Labelled sample listing. Not a real provider.', 40, 70, 0, 'UK-SAMPLE-282', 'SAMPLE-UK-TE-282', 'Teacher (sample)', 'Sample Cover UK', 'POL-SAMPLE-282', '2027-06-14', 'Unverified', 'available', 4.15, 1, true, 'active', 'No documents submitted yet.'),
  ('00000000-0000-4000-8000-000000000283', '00000000-0000-4000-8000-000000000182', 'Sample — Ancoats Plumbing', 'Fictional Manchester plumber. Hot water, leaks, and bathroom fit-offs. Labelled sample listing. Not a real provider.', 50, 80, 35, 'UK-SAMPLE-283', 'SAMPLE-UK-PL-283', 'Plumbing (sample)', 'Sample Cover UK', 'POL-SAMPLE-283', '2027-11-01', 'Compliance Checked', 'available', 4.45, 4, true, 'active', 'Sample compliance notes only. Not a Gas Safe Register check.'),
  ('00000000-0000-4000-8000-000000000284', '00000000-0000-4000-8000-000000000183', 'Sample — Digbeth Electrical', 'Fictional Birmingham electrician. Consumer units, lighting, and EV points. Labelled sample listing. Not a real provider.', 55, 85, 40, 'UK-SAMPLE-284', 'SAMPLE-UK-EL-284', 'Electrical (sample)', 'Sample Cover UK', 'POL-SAMPLE-284', '2027-04-19', 'Documents Submitted', 'limited', 4.20, 2, true, 'active', 'Sample documents submitted. Not a competent person scheme check.'),
  ('00000000-0000-4000-8000-000000000285', '00000000-0000-4000-8000-000000000184', 'Sample — Hackney Nursing Care', 'Fictional London nursing listing. Community nursing visits and post-visit support. Labelled sample listing. Not a real provider and not medical advice.', 35, 60, 0, 'UK-SAMPLE-285', 'SAMPLE-UK-NU-285', 'Nurse (sample)', 'Sample Cover UK', 'POL-SAMPLE-285', '2027-07-07', 'Under Review', 'available', 4.25, 2, true, 'active', 'Sample review in progress.'),
  ('00000000-0000-4000-8000-000000000286', '00000000-0000-4000-8000-000000000185', 'Sample — Edinburgh Accounting Desk', 'Fictional Edinburgh accountant. Bookkeeping and small-business accounts. Labelled sample listing. Not a real provider and not tax advice.', 50, 85, 0, 'UK-SAMPLE-286', 'SAMPLE-UK-AC-286', 'Accountant (sample)', 'Sample Cover UK', 'POL-SAMPLE-286', '2027-02-20', 'Compliance Checked', 'available', 4.35, 3, true, 'active', 'Sample compliance notes only. Not a government verification.'),
  ('00000000-0000-4000-8000-000000000287', '00000000-0000-4000-8000-000000000186', 'Sample — Glasgow Building Co', 'Fictional Glasgow builder. Alterations, kitchens, and small renovations. Labelled sample listing. Not a real provider.', 55, 90, 0, 'UK-SAMPLE-287', 'SAMPLE-UK-BD-287', 'Builder (sample)', 'Sample Cover UK', 'POL-SAMPLE-287', '2027-03-15', 'Compliance Checked', 'available', 4.40, 5, true, 'active', 'Sample compliance notes only. Not a CSCS or building-control verification.'),
  ('00000000-0000-4000-8000-000000000288', '00000000-0000-4000-8000-000000000187', 'Sample — Cardiff IT Support', 'Fictional Cardiff IT support listing. Networks, devices, and small-business technology help. Labelled sample listing. Not a real provider.', 45, 75, 0, 'UK-SAMPLE-288', 'SAMPLE-UK-IT-288', 'IT services (sample)', 'Sample Cover UK', 'POL-SAMPLE-288', '2027-09-09', 'Unverified', 'available', 4.05, 1, true, 'active', 'No documents submitted yet.'),
  ('00000000-0000-4000-8000-000000000289', '00000000-0000-4000-8000-000000000188', 'Sample — Belfast Finish Painting', 'Fictional Belfast painter. Interior, exterior, and terrace finishes. Labelled sample listing. Not a real provider.', 35, 60, 25, 'UK-SAMPLE-289', 'SAMPLE-UK-PT-289', 'Painting (sample)', 'Sample Cover UK', 'POL-SAMPLE-289', '2027-07-07', 'Under Review', 'available', 4.15, 2, true, 'active', 'Sample review in progress.')
on conflict (id) do nothing;

insert into tradie_trades (tradie_id, trade_slug) values
  ('00000000-0000-4000-8000-000000000278', 'electrical'),
  ('00000000-0000-4000-8000-000000000279', 'plumbing'),
  ('00000000-0000-4000-8000-000000000280', 'carpentry'),
  ('00000000-0000-4000-8000-000000000281', 'hvac'),
  ('00000000-0000-4000-8000-000000000282', 'teaching'),
  ('00000000-0000-4000-8000-000000000283', 'plumbing'),
  ('00000000-0000-4000-8000-000000000284', 'electrical'),
  ('00000000-0000-4000-8000-000000000285', 'nursing'),
  ('00000000-0000-4000-8000-000000000286', 'accounting'),
  ('00000000-0000-4000-8000-000000000287', 'building'),
  ('00000000-0000-4000-8000-000000000288', 'it-technology'),
  ('00000000-0000-4000-8000-000000000289', 'painting')
on conflict do nothing;

insert into tradie_service_areas (tradie_id, region, suburb)
select v.tradie_id::uuid, v.region, v.suburb
from (
  values
    ('00000000-0000-4000-8000-000000000278', 'Edinburgh', 'Leith'),
    ('00000000-0000-4000-8000-000000000279', 'Glasgow', 'Finnieston'),
    ('00000000-0000-4000-8000-000000000280', 'Cardiff', 'Canton'),
    ('00000000-0000-4000-8000-000000000281', 'Belfast', 'Titanic Quarter'),
    ('00000000-0000-4000-8000-000000000282', 'London', 'Shoreditch'),
    ('00000000-0000-4000-8000-000000000283', 'Manchester', 'Ancoats'),
    ('00000000-0000-4000-8000-000000000284', 'Birmingham', 'Digbeth'),
    ('00000000-0000-4000-8000-000000000285', 'London', 'Hackney'),
    ('00000000-0000-4000-8000-000000000286', 'Edinburgh', 'Edinburgh'),
    ('00000000-0000-4000-8000-000000000287', 'Glasgow', 'Glasgow'),
    ('00000000-0000-4000-8000-000000000288', 'Cardiff', 'Cardiff'),
    ('00000000-0000-4000-8000-000000000289', 'Belfast', 'Belfast')
) as v(tradie_id, region, suburb)
where not exists (
  select 1
  from tradie_service_areas a
  where a.tradie_id = v.tradie_id::uuid
    and a.region = v.region
    and coalesce(a.suburb, '') = coalesce(v.suburb, '')
);

insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, status, booked_quote_id, is_sample) values
  ('00000000-0000-4000-8000-000000000336', '00000000-0000-4000-8000-000000000031', 'Sample — Consumer unit check in Leith', 'electrical', 'Leith', 'Edinburgh', 'Sample Edinburgh job: inspect an older consumer unit and quote labelled circuits for a flat.', 180, 520, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000337', '00000000-0000-4000-8000-000000000032', 'Sample — Boiler leak in Finnieston', 'plumbing', 'Finnieston', 'Glasgow', 'Sample Glasgow job: inspect a dripping boiler and quote a repair or replacement.', 120, 480, 'urgent', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000338', '00000000-0000-4000-8000-000000000033', 'Sample — Fitted wardrobe repair in Canton', 'carpentry', 'Canton', 'Cardiff', 'Sample Cardiff job: repair a sticking wardrobe door and quote a tidy-up of the fitted storage.', 90, 280, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000339', '00000000-0000-4000-8000-000000000034', 'Sample — Heat pump service in Titanic Quarter', 'hvac', 'Titanic Quarter', 'Belfast', 'Sample Belfast job: service a heat pump and report any faults before winter.', 80, 240, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000340', '00000000-0000-4000-8000-000000000035', 'Sample — Community nursing visit in Shoreditch', 'nursing', 'Shoreditch', 'London', 'Sample London job: a community nursing visit for a household needing lawful nursing support.', 40, 120, 'this_week', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000341', '00000000-0000-4000-8000-000000000014', 'Sample — Supply teaching cover in Hackney', 'teaching', 'Hackney', 'London', 'Sample London job: short-term classroom supply teaching for a local school support request.', 80, 220, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000342', '00000000-0000-4000-8000-000000000031', 'Sample — Office network check in Edinburgh', 'it-technology', 'Edinburgh', 'Edinburgh', 'Sample Edinburgh job: check a small office network and quote a tidy-up of cabling and Wi-Fi coverage.', 90, 280, 'flexible', 'Open', null, true),
  ('00000000-0000-4000-8000-000000000343', '00000000-0000-4000-8000-000000000033', 'Sample — Terrace repaint in Canton', 'painting', 'Canton', 'Cardiff', 'Sample Cardiff job: prepare and repaint weathered exterior walls on a terrace house.', 900, 2400, 'flexible', 'Open', null, true)
on conflict (id) do nothing;

-- Later-market samples were labelled during an earlier global catalogue pass.
-- Keep those held markets honest until their launch phase opens.
update tradie_profiles p
set bio = replace(
  p.bio,
  'Labelled sample listing for this live market.',
  'Labelled sample listing. This market stays held until its launch phase opens.'
)
where p.bio like '%Labelled sample listing for this live market.%'
  and exists (
    select 1
    from tradie_service_areas a
    where a.tradie_id = p.id
      and a.region in (
        'Toronto',
        'Vancouver',
        'Wider Canada',
        'New York',
        'Los Angeles',
        'Wider United States',
        'Singapore',
        'Dubai',
        'Hong Kong',
        'Worldwide'
      )
  );
