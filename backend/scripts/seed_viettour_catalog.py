"""
VietTour portable catalog seeder.

Run from backend:
    python scripts/seed_viettour_catalog.py --database DATABASE --dry-run
    python scripts/seed_viettour_catalog.py --database DATABASE --apply
"""

import argparse
import json
import re

from pathlib import Path
from datetime import timedelta
from collections import Counter

from sqlalchemy import text
from app.database import engine

ROOT = Path(__file__).resolve().parents[2]

CATALOG = (
    ROOT / "database" / "seeds" / "viettour_catalog.json"
)

TABLES = (
    "tours",
    "destinations",
    "tour_destinations",
    "tour_itineraries",
    "tour_specialties",
    "tour_schedules"
)

EXPECTED = {
    "tours": 60,
    "destinations": 158,
    "tour_destinations": 188,
    "tour_itineraries": 1356,
    "tour_specialties": 242,
    "tour_schedules": 360
}

PROTECTED = (
    "users",
    "bookings",
    "booking_passengers",
    "payments",
    "reviews",
    "tour_guides",
    "guide_assignments"
)

def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def identifier(value):
    require(
        re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", value),
        f"Invalid SQL identifier: {value}"
    )
    return f"`{value}`"

def count_rows(conn, table):
    return conn.execute(text(
        f"SELECT COUNT(*) FROM {identifier(table)}"
    )).scalar_one()

def signature(rows):
    return Counter(
        json.dumps(
            dict(row),
            ensure_ascii=False,
            sort_keys=True,
            default=str
        )
        for row in rows
    )

def read_rows(conn, table):
    return [
        dict(row)
        for row in conn.execute(text(
            f"SELECT * FROM {identifier(table)}"
        )).mappings()
    ]

def insert_rows(conn, table, rows):

    groups = {}

    for row in rows:
        keys = tuple(sorted(row))
        groups.setdefault(keys, []).append(row)

    inserted = 0

    for keys, batch in groups.items():

        columns = ", ".join(
            identifier(key) for key in keys
        )

        placeholders = ", ".join(
            f":{key}" for key in keys
        )

        sql = text(
            f"INSERT INTO {identifier(table)} "
            f"({columns}) VALUES ({placeholders})"
        )

        conn.execute(sql, batch)

        inserted += len(batch)

    return inserted

def main():

    parser = argparse.ArgumentParser(
        description="Initialize VietTour demo catalog"
    )

    parser.add_argument("--database", required=True)

    mode = parser.add_mutually_exclusive_group(
        required=True
    )

    mode.add_argument("--dry-run", action="store_true")
    mode.add_argument("--apply", action="store_true")

    args = parser.parse_args()

    require(
        CATALOG.is_file(),
        f"Catalog not found: {CATALOG}"
    )

    payload = json.loads(
        CATALOG.read_text(encoding="utf-8")
    )

    require(
        payload["format_version"] == 1,
        "Unsupported catalog format"
    )

    require(
        payload["purpose"] == "demo_catalog",
        "Invalid catalog purpose"
    )

    data = {
        table: payload[table]
        for table in TABLES
    }

    counts = {
        table: len(rows)
        for table, rows in data.items()
    }

    require(counts == EXPECTED, "Catalog count mismatch")
    require(payload["counts"] == counts, "Metadata mismatch")

    tour_ids = {r["id"] for r in data["tours"]}

    destination_ids = {
        r["id"] for r in data["destinations"]
    }

    require(len(tour_ids) == 60, "Duplicate tour IDs")
    require(len(destination_ids) == 158, "Duplicate destination IDs")

    durations = {
        r["id"]: int(r["duration_days"])
        for r in data["tours"]
    }

    for table in TABLES:

        for row in data[table]:

            if "tour_id" in row:
                require(
                    row["tour_id"] in tour_ids,
                    f"Invalid tour reference: {table}"
                )

            if row.get("destination_id") is not None:
                require(
                    row["destination_id"] in destination_ids,
                    f"Invalid destination reference: {table}"
                )

    print("Catalog validation: PASS")

    with engine.connect() as conn:

        transaction = conn.begin()

        try:

            actual_db = conn.execute(text(
                "SELECT DATABASE()"
            )).scalar_one()

            require(
                actual_db == args.database,
                f"Database mismatch: {actual_db}"
            )

            require(
                actual_db != "quan_ly_tour_du_lich_test",
                "Do not seed the integration test database"
            )

            print("Target database:", actual_db)

            metadata = {
                row["TABLE_NAME"]: row["ENGINE"]
                for row in conn.execute(text("""
                    SELECT TABLE_NAME, ENGINE
                    FROM information_schema.TABLES
                    WHERE TABLE_SCHEMA = DATABASE()
                """)).mappings()
            }

            for table in TABLES + PROTECTED:

                require(
                    table in metadata,
                    f"Missing table: {table}"
                )

                require(
                    metadata[table] == "InnoDB",
                    f"Non-transactional table: {table}"
                )

            triggers = conn.execute(text("""
                SELECT COUNT(*)
                FROM information_schema.TRIGGERS
                WHERE TRIGGER_SCHEMA = DATABASE()
            """)).scalar_one()

            require(
                triggers == 0,
                "Unexpected database triggers"
            )

            before = {
                table: count_rows(conn, table)
                for table in TABLES
            }

            require(
                all(value == 0 for value in before.values()),
                f"Catalog tables must be empty: {before}"
            )

            protected_before = {
                table: signature(read_rows(conn, table))
                for table in PROTECTED
            }

            today = conn.execute(text(
                "SELECT CURRENT_DATE()"
            )).scalar_one()

            schedules = []

            for template in data["tour_schedules"]:

                row = dict(template)

                offset = int(
                    row.pop("departure_offset_days")
                )

                length = int(
                    row.pop("trip_length_days")
                )

                require(offset >= 0, "Invalid departure offset")

                require(
                    length + 1 == durations[row["tour_id"]],
                    "Schedule duration mismatch"
                )

                departure = today + timedelta(days=offset + 7)

                row["departure_date"] = departure
                row["return_date"] = departure + timedelta(
                    days=length
                )

                require(
                    row["status"] == "open",
                    "Invalid schedule status"
                )

                require(
                    int(row["capacity"]) > 0,
                    "Invalid capacity"
                )

                schedules.append(row)

            data["tour_schedules"] = schedules

            schedule_keys = {
                (r["tour_id"], r["departure_date"])
                for r in schedules
            }

            require(
                len(schedule_keys) == len(schedules),
                "Duplicate departure dates"
            )

            for table in TABLES:

                columns = {
                    row["Field"]
                    for row in conn.execute(text(
                        f"SHOW COLUMNS FROM {identifier(table)}"
                    )).mappings()
                }

                for row in data[table]:

                    require(
                        set(row).issubset(columns),
                        f"Schema mismatch: {table}"
                    )

            print("Schema validation: PASS")
            print("Empty catalog guard: PASS")

            inserted = {}

            for table in TABLES:

                inserted[table] = insert_rows(
                    conn, table, data[table]
                )

                print(
                    f"INSERT {table}: {inserted[table]}"
                )

            after = {
                table: count_rows(conn, table)
                for table in TABLES
            }

            require(
                after == EXPECTED,
                f"Final count mismatch: {after}"
            )

            for table in TABLES:

                actual = read_rows(conn, table)
                expected = data[table]

                keys = tuple(sorted(expected[0]))

                projected = [
                    {key: row[key] for key in keys}
                    for row in actual
                ]

                require(
                    signature(projected) == signature(expected),
                    f"Inserted content mismatch: {table}"
                )

            coverage = conn.execute(text("""
                SELECT tour_id, COUNT(*) AS total
                FROM tour_schedules
                WHERE status = 'open'
                  AND departure_date > CURRENT_DATE()
                GROUP BY tour_id
            """)).mappings().all()

            require(
                len(coverage) == 60
                and all(r["total"] == 6 for r in coverage),
                "Incomplete schedule coverage"
            )

            for table in PROTECTED:

                require(
                    signature(read_rows(conn, table))
                    == protected_before[table],
                    f"Protected table changed: {table}"
                )

            print("Catalog verification: PASS")
            print("Schedule coverage: PASS")
            print("Protected tables: PASS")

            if args.dry_run:

                transaction.rollback()

                print("ROLLBACK: SUCCESS")
                print("PASS: DRY RUN")

            else:

                transaction.commit()

                print("COMMIT: SUCCESS")
                print("PASS: CATALOG SEEDED")

        except Exception:

            if transaction.is_active:
                transaction.rollback()

            raise

if __name__ == "__main__":
    main()