-- Optional details only; existing records remain unchanged.
alter table public.leads
  add column student_name text check (student_name is null or char_length(student_name) <= 120),
  add column student_age smallint check (student_age is null or student_age between 0 and 120);
