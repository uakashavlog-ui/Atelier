-- Harden guest and customer order placement: enforce Pakistani mobile format,
-- validate product variants, prevent duplicate-line stock overselling, and persist notes.
CREATE OR REPLACE FUNCTION public.place_order(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_user uuid := (SELECT auth.uid());
  v_name text := nullif(trim(payload->>'customer_name'), '');
  v_phone text := nullif(trim(payload->>'customer_phone'), '');
  v_email text := nullif(trim(payload->>'customer_email'), '');
  v_address text := nullif(trim(payload->>'address_line'), '');
  v_city text := nullif(trim(payload->>'city'), '');
  v_postal text := nullif(trim(payload->>'postal_code'), '');
  v_notes text := nullif(trim(payload->>'notes'), '');
  v_coupon text := upper(trim(coalesce(payload->>'coupon_code', '')));
  v_item jsonb;
  v_product public.products%rowtype;
  v_coupon_row public.coupons%rowtype;
  v_stock record;
  v_qty integer;
  v_size text;
  v_color text;
  v_subtotal numeric(10,2) := 0;
  v_discount numeric(10,2) := 0;
  v_shipping numeric(10,2) := 0;
  v_total numeric(10,2);
  v_free_min numeric(10,2);
  v_default_shipping numeric(10,2);
  v_order_id uuid;
  v_order_no text;
  v_unit numeric(10,2);
  v_line numeric(10,2);
  v_image text;
BEGIN
  IF v_name IS NULL OR v_phone IS NULL OR v_address IS NULL OR v_city IS NULL THEN
    RAISE EXCEPTION 'Name, phone, address and city are required';
  END IF;

  v_phone := regexp_replace(v_phone, '\s+', '', 'g');
  IF v_phone !~ '^03[0-9]{2}-?[0-9]{7}$' THEN
    RAISE EXCEPTION 'Invalid Pakistani mobile number. Use 03XX-XXXXXXX format';
  END IF;

  IF jsonb_typeof(payload->'items') IS DISTINCT FROM 'array'
     OR jsonb_array_length(payload->'items') = 0 THEN
    RAISE EXCEPTION 'At least one item is required';
  END IF;

  SELECT free_shipping_min, shipping_fee
  INTO v_free_min, v_default_shipping
  FROM public.site_settings
  WHERE id = 1;

  v_free_min := coalesce(v_free_min, 2000);
  v_default_shipping := coalesce(v_default_shipping, 200);

  -- Lock each product once in deterministic order and validate aggregate quantities.
  -- This prevents duplicate cart lines (different sizes/colors) from overselling stock.
  FOR v_stock IN
    SELECT (item->>'product_id')::uuid AS product_id,
           sum((item->>'quantity')::integer)::integer AS quantity
    FROM jsonb_array_elements(payload->'items') AS item
    GROUP BY (item->>'product_id')::uuid
    ORDER BY (item->>'product_id')::uuid
  LOOP
    SELECT * INTO v_product
    FROM public.products
    WHERE id = v_stock.product_id AND is_published
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'A product is unavailable';
    END IF;

    IF v_stock.quantity <= 0 THEN
      RAISE EXCEPTION 'Invalid item quantity';
    END IF;

    IF v_product.stock_quantity < v_stock.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for %', v_product.name;
    END IF;
  END LOOP;

  FOR v_item IN SELECT value FROM jsonb_array_elements(payload->'items')
  LOOP
    v_qty := coalesce((v_item->>'quantity')::integer, 0);
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Invalid item quantity';
    END IF;

    SELECT * INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid AND is_published;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'A product is unavailable';
    END IF;

    v_size := nullif(trim(v_item->>'size'), '');
    v_color := nullif(trim(v_item->>'color'), '');

    IF v_size IS NULL OR NOT (v_product.sizes @> ARRAY[v_size]) THEN
      RAISE EXCEPTION 'Please select a valid size for %', v_product.name;
    END IF;

    IF jsonb_typeof(v_product.colors) = 'array'
       AND jsonb_array_length(v_product.colors) > 0
       AND (
         v_color IS NULL
         OR NOT EXISTS (
           SELECT 1
           FROM jsonb_array_elements(v_product.colors) AS color
           WHERE color->>'name' = v_color
         )
       ) THEN
      RAISE EXCEPTION 'Please select a valid color for %', v_product.name;
    END IF;

    v_unit := CASE
      WHEN v_product.is_on_sale AND v_product.sale_price IS NOT NULL
        THEN v_product.sale_price
      ELSE v_product.price
    END;
    v_subtotal := v_subtotal + v_unit * v_qty;
  END LOOP;

  IF v_coupon <> '' THEN
    SELECT * INTO v_coupon_row
    FROM public.coupons
    WHERE code = v_coupon AND is_active
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Coupon not found or inactive';
    END IF;
    IF v_coupon_row.expires_at IS NOT NULL AND v_coupon_row.expires_at <= now() THEN
      RAISE EXCEPTION 'Coupon has expired';
    END IF;
    IF v_coupon_row.usage_limit IS NOT NULL
       AND v_coupon_row.used_count >= v_coupon_row.usage_limit THEN
      RAISE EXCEPTION 'Coupon usage limit reached';
    END IF;
    IF v_subtotal < v_coupon_row.min_order_amount THEN
      RAISE EXCEPTION 'Minimum order amount for coupon not reached';
    END IF;

    v_discount := CASE
      WHEN v_coupon_row.type = 'percentage'
        THEN round(least(v_subtotal, v_subtotal * v_coupon_row.value / 100), 2)
      ELSE least(v_subtotal, v_coupon_row.value)
    END;
  END IF;

  v_shipping := CASE
    WHEN (v_subtotal - v_discount) >= v_free_min THEN 0
    ELSE v_default_shipping
  END;
  v_total := greatest(0, v_subtotal - v_discount) + v_shipping;
  v_order_no := public.generate_order_number();

  INSERT INTO public.orders (
    order_number, user_id, customer_name, customer_phone, customer_email,
    address_line, city, postal_code, notes, subtotal, shipping_fee,
    discount_amount, total, coupon_code, payment_method, status
  )
  VALUES (
    v_order_no, v_user, v_name, v_phone, v_email,
    v_address, v_city, v_postal, v_notes, v_subtotal, v_shipping,
    v_discount, v_total, nullif(v_coupon, ''), 'cod', 'pending'
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(payload->'items')
  LOOP
    v_qty := (v_item->>'quantity')::integer;

    SELECT * INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid;

    v_unit := CASE
      WHEN v_product.is_on_sale AND v_product.sale_price IS NOT NULL
        THEN v_product.sale_price
      ELSE v_product.price
    END;
    v_line := v_unit * v_qty;

    SELECT pi.url INTO v_image
    FROM public.product_images pi
    WHERE pi.product_id = v_product.id
    ORDER BY pi.sort_order
    LIMIT 1;

    INSERT INTO public.order_items (
      order_id, product_id, product_name, image_url, size, color,
      quantity, unit_price, line_total
    )
    VALUES (
      v_order_id, v_product.id, v_product.name, v_image,
      nullif(v_item->>'size', ''), nullif(v_item->>'color', ''),
      v_qty, v_unit, v_line
    );

    UPDATE public.products
    SET stock_quantity = stock_quantity - v_qty
    WHERE id = v_product.id;
  END LOOP;

  IF v_coupon <> '' THEN
    UPDATE public.coupons
    SET used_count = used_count + 1
    WHERE id = v_coupon_row.id;
  END IF;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_no,
    'total', v_total,
    'subtotal', v_subtotal,
    'shipping_fee', v_shipping,
    'discount_amount', v_discount
  );
END;
$function$;
