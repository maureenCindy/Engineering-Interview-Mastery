-- Companion documents are immutable release members, separate from counting
-- card/note artifacts. Existing staged releases have no companion payload.
CREATE TABLE content_practice_companion (
    release_id text NOT NULL,
    companion_id text NOT NULL,
    module_id text NOT NULL,
    source_path text NOT NULL,
    sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
    raw_text text NOT NULL,
    PRIMARY KEY (release_id,companion_id),
    FOREIGN KEY (release_id,module_id) REFERENCES content_module(release_id,module_id)
);
