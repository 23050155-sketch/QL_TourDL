CREATE TABLE IF NOT EXISTS tour_itineraries (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    tour_id BIGINT UNSIGNED NOT NULL,
    destination_id BIGINT UNSIGNED NULL,

    day_number INT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    title VARCHAR(255) NOT NULL,
    description TEXT NULL,

    activity_type ENUM(
        'sightseeing',
        'transport',
        'meal',
        'leisure',
        'experience',
        'shopping',
        'rest'
    ) NOT NULL DEFAULT 'sightseeing',

    sort_order INT NOT NULL DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_itinerary_order (
        tour_id,
        day_number,
        sort_order
    ),

    KEY idx_itinerary_destination (destination_id),

    CONSTRAINT fk_itinerary_tour
        FOREIGN KEY (tour_id)
        REFERENCES tours(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_itinerary_destination
        FOREIGN KEY (destination_id)
        REFERENCES destinations(id)
        ON DELETE SET NULL,

    CONSTRAINT chk_itinerary_day
        CHECK (day_number >= 1),

    CONSTRAINT chk_itinerary_order
        CHECK (sort_order >= 1),

    CONSTRAINT chk_itinerary_time
        CHECK (
            start_time >= '00:00:00'
            AND end_time < '24:00:00'
            AND end_time > start_time
        )

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS tour_specialties (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    tour_id BIGINT UNSIGNED NOT NULL,

    name VARCHAR(150) NOT NULL,
    province VARCHAR(150) NOT NULL,
    description TEXT NULL,
    image_url VARCHAR(500) NULL,

    category ENUM(
        'food',
        'drink',
        'souvenir'
    ) NOT NULL DEFAULT 'food',

    sort_order INT NOT NULL DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    UNIQUE KEY uq_tour_specialty (
        tour_id,
        name,
        province
    ),

    KEY idx_specialty_order (
        tour_id,
        sort_order
    ),

    CONSTRAINT fk_specialty_tour
        FOREIGN KEY (tour_id)
        REFERENCES tours(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_specialty_order
        CHECK (sort_order >= 1)

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;