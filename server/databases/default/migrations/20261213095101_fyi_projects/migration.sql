-- Keep the data from the earlier app for rollback. Only explicit submissions enter this gallery.
CREATE TABLE fyi_projects (
  domain         text PRIMARY KEY,
  submitted_at   bigint NOT NULL,
  status         text NOT NULL CHECK (status IN ('pending', 'preview', 'rejected', 'listed')),
  title          text,
  screenshot_key text,
  site_category  text,
  alt_text       text
);
CREATE INDEX fyi_projects_published_idx ON fyi_projects (submitted_at DESC, domain) WHERE status = 'listed';
