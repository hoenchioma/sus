-- Speeds up the daily cap on one-phone uploads, which counts recent uploaded games.
CREATE INDEX games_source_ended ON games (source, ended_at);
