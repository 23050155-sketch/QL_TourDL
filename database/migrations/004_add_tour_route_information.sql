ALTER TABLE tours
    ADD COLUMN departure_location VARCHAR(150) NULL,
    ADD COLUMN pickup_point VARCHAR(255) NULL,
    ADD COLUMN return_location VARCHAR(150) NULL,
    ADD COLUMN transportation VARCHAR(150) NULL,
    ADD COLUMN route_summary VARCHAR(500) NULL,
    ADD COLUMN accommodation VARCHAR(500) NULL;
