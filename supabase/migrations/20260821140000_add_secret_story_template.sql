-- A reusable, free Secret Story template that uses the existing wishes data model.
insert into public.templates (
  title, category_id, pages, badge, label, sub, photo, price, discount_price, is_premium, "order", active
)
select
  'Secret Story',
  c.id,
  8,
  'New',
  'Secret Story',
  'A private story, unlocked with a PIN',
  'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=85',
  0,
  0,
  false,
  0,
  true
from public.categories c
where c.name = 'Love'
  and not exists (select 1 from public.templates where title = 'Secret Story');
