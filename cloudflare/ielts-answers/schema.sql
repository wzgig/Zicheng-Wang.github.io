CREATE TABLE IF NOT EXISTS revisions (
  question TEXT NOT NULL,
  version INTEGER NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('draft','published','original')),
  body TEXT NOT NULL,
  saved TEXT NOT NULL,
  PRIMARY KEY (question, version)
);
