-- Until now each service area was saved with the provider's main country, so London could be stored as Australia. The
-- site ignored that value for a listed city and always used the city's own country. It now relies on the saved one, so
-- this writes down what the site was already showing. A provider in a namesake city can type it with its country.
-- Glasgow, Edinburgh, Cardiff and Belfast are left alone, because they were not listed when these areas were saved.
update tradie_service_areas a
set country = m.country
from (values
  ('Sydney', 'Australia'),
  ('Central Coast', 'Australia'),
  ('Newcastle', 'Australia'),
  ('Wider NSW', 'Australia'),
  ('Melbourne', 'Australia'),
  ('Brisbane', 'Australia'),
  ('Gold Coast', 'Australia'),
  ('Perth', 'Australia'),
  ('Adelaide', 'Australia'),
  ('Canberra', 'Australia'),
  ('Hobart', 'Australia'),
  ('Darwin', 'Australia'),
  ('Wider Australia', 'Australia'),
  ('Auckland', 'New Zealand'),
  ('Wellington', 'New Zealand'),
  ('Christchurch', 'New Zealand'),
  ('Hamilton', 'New Zealand'),
  ('Tauranga', 'New Zealand'),
  ('Queenstown', 'New Zealand'),
  ('Dunedin', 'New Zealand'),
  ('Wider New Zealand', 'New Zealand'),
  ('London', 'United Kingdom'),
  ('Manchester', 'United Kingdom'),
  ('Birmingham', 'United Kingdom'),
  ('Wider United Kingdom', 'United Kingdom'),
  ('Toronto', 'Canada'),
  ('Vancouver', 'Canada'),
  ('Wider Canada', 'Canada'),
  ('New York', 'United States'),
  ('Los Angeles', 'United States'),
  ('Wider United States', 'United States'),
  ('Singapore', 'Singapore'),
  ('Dubai', 'United Arab Emirates'),
  ('Hong Kong', 'Hong Kong'),
  ('Paris', 'France'),
  ('Berlin', 'Germany'),
  ('Madrid', 'Spain'),
  ('Mumbai', 'India'),
  ('Tokyo', 'Japan'),
  ('Johannesburg', 'South Africa'),
  ('São Paulo', 'Brazil')
) as m (region, country)
where a.region = m.region and a.country is distinct from m.country;
