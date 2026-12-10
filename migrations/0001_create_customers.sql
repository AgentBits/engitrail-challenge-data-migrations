CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  -- Two capital letters, such as GB, US or FR.
  country TEXT NOT NULL CHECK (length(country) = 2 AND country = upper(country))
);
