DROP POLICY IF EXISTS "Public check coupons" ON public.coupons;

CREATE OR REPLACE FUNCTION public.validate_coupon(coupon_code text)
RETURNS TABLE (
  id uuid,
  code text,
  description text,
  discount_type text,
  discount_value numeric,
  minimum_amount numeric,
  maximum_discount numeric,
  starts_at timestamp with time zone,
  expires_at timestamp with time zone,
  usage_limit integer,
  usage_count integer,
  is_active boolean
)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT c.id, c.code, c.description, c.discount_type, c.discount_value, c.minimum_amount, c.maximum_discount, c.starts_at, c.expires_at, c.usage_limit, c.usage_count, c.is_active
  FROM public.coupons c
  WHERE c.code ILIKE coupon_code AND c.is_active = true
  LIMIT 1;
END;
$$;
