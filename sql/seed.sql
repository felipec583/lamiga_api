-- Reference catalog only (areas + products). Users come from registration.

INSERT INTO area (name, fee)
VALUES
  ('centro', 2000),
  ('norte', 3000),
  ('sur', 3000)
ON CONFLICT (name) DO NOTHING;

INSERT INTO product (name, category, price, stock)
VALUES
  ('Marraqueta (unidad)', 'Pan', 350, 32),
  ('Hallulla (unidad)', 'Pan', 400, 26),
  ('Pan amasado (unidad)', 'Pan', 650, 16),
  ('Medialuna (unidad)', 'Dulces', 1200, 14),
  ('Queque (porción)', 'Dulces', 1800, 9),
  ('Empanada de queso', 'Salados', 2500, 12)
ON CONFLICT (name) DO NOTHING;