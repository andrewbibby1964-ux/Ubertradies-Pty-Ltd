update tradie_profiles p set
  review_count = coalesce((
    select count(*)::int
    from reviews r
    join users u on u.id = r.customer_id
    join jobs j on j.id = r.job_id
    where r.tradie_id = p.id
      and u.is_demo = false
      and j.is_sample = false
      and u.email not ilike '%@ubertradies.example'
  ), 0),
  rating_avg = coalesce((
    select round(avg(r.rating)::numeric, 2)
    from reviews r
    join users u on u.id = r.customer_id
    join jobs j on j.id = r.job_id
    where r.tradie_id = p.id
      and u.is_demo = false
      and j.is_sample = false
      and u.email not ilike '%@ubertradies.example'
  ), 0);
