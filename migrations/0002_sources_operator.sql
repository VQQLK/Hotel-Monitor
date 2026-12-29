-- Расширение схемы для многопровайдерной архитектуры:
-- источники (провенанс) и оператор/УК.
ALTER TABLE candidates ADD COLUMN sources TEXT;
ALTER TABLE candidates ADD COLUMN operator TEXT;
CREATE INDEX IF NOT EXISTS idx_candidates_rooms_type ON candidates(rooms_count, hotel_type_id);
