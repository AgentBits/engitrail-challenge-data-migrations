-- Made-up customers and orders, as they are in production before 0004 runs.
INSERT INTO customers (customer_id, name, email, country) VALUES
  (1, 'Priya Shah', 'priya.shah@example.com', 'GB'),
  (2, 'Ben Carter', 'ben.carter@example.com', 'US'),
  (3, 'Amara Okafor', 'amara@example.com', 'FR'),
  (4, 'Chen Wei', 'chen.wei@example.com', 'DE'),
  (5, 'Zoe Clarke', 'zoe@example.com', 'GB');

INSERT INTO orders (order_id, customer_id, ordered_at, total_cents, note) VALUES
  (1, 1, '2026-10-02T09:14:00Z', 2846, NULL),
  (2, 2, '2026-10-03T17:40:00Z', 3398, 'gift wrap'),
  (3, 3, '2026-10-05T11:02:00Z', 2050, NULL),
  (4, 1, '2026-10-09T08:30:00Z', 1299, NULL),
  (5, 4, '2026-10-12T20:15:00Z', 6948, 'leave at the door'),
  (6, 2, '2026-10-20T13:05:00Z', 0, 'replacement');
