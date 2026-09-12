-- Add a premium template
INSERT INTO public.templates (id, title, category_id, pages, badge, label, sub, photo, price, discount_price, is_premium, active, "order")
SELECT 
  gen_random_uuid(),
  'Golden Romance',
  (SELECT id FROM public.categories WHERE name ILIKE '%Love%' LIMIT 1),
  10,
  'VIP',
  '10 Frames',
  'ultra-premium-dark',
  'https://images.unsplash.com/photo-1518199268839-49f7018f4552?w=800&q=80',
  2500,
  1499,
  true,
  true,
  1
WHERE NOT EXISTS (SELECT 1 FROM public.templates WHERE sub = 'ultra-premium-dark');
