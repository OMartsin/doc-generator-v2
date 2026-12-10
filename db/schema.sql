CREATE TABLE IF NOT EXISTS journal (
  id SERIAL PRIMARY KEY,
  year INTEGER NOT NULL,
  number INTEGER NOT NULL,
  document_date DATE NOT NULL,
  document_set TEXT NOT NULL,
  counterparty_key TEXT NOT NULL,
  counterparty_name TEXT NOT NULL,
  total_cents BIGINT NOT NULL,
  currency TEXT NOT NULL,
  draft JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (year, number)
);
