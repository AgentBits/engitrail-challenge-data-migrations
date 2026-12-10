-- A column that may be empty is easy to add: existing rows get NULL.
ALTER TABLE orders ADD COLUMN note TEXT;
