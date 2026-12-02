-- Run against the intended database only.
-- Resolve duplicate visit orders before applying.

ALTER TABLE tour_destinations
ADD CONSTRAINT uq_tour_destination_visit_order
UNIQUE (tour_id, visit_order);
