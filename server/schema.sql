CREATE TABLE IF NOT EXISTS pizza_runs (
  run_id uuid PRIMARY KEY,
  route text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('easy','normal','hard')),
  nickname varchar(16) NOT NULL CHECK (length(nickname) > 0),
  elapsed_ms integer NOT NULL CHECK (elapsed_ms > 0),
  slices integer NOT NULL CHECK (slices >= 0),
  posted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pizza_runs_ranking ON pizza_runs
  (route, difficulty, elapsed_ms, slices DESC, posted_at, run_id);
