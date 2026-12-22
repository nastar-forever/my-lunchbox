CREATE TABLE lunchboxes (
    id      INTEGER PRIMARY KEY,  AUTOINCREMENT,
    lbname  TEXT    NOT     NULL,
    lbdata  TEXT    NOT     NULL
);

CREATE INDEX idx_lunchboxes_lbname ON lunchboxes(lbname);