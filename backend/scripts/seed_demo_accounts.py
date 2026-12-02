import argparse
from getpass import getpass

from sqlalchemy import text
from app.database import engine, SessionLocal
from app.core.security import verify_password

from scripts.seed_demo_data import (
    seed_users,
    seed_guides
)


EXPECTED = {
    "tours": 60,
    "destinations": 158,
    "tour_destinations": 188,
    "tour_itineraries": 1356,
    "tour_specialties": 242,
    "tour_schedules": 360,
    "bookings": 0,
    "booking_passengers": 0,
    "payments": 0,
    "reviews": 0,
    "guide_assignments": 0
}


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def main():

    parser = argparse.ArgumentParser()

    parser.add_argument("--database", required=True)

    mode = parser.add_mutually_exclusive_group(
        required=True
    )

    mode.add_argument("--apply", action="store_true")
    mode.add_argument("--dry-run", action="store_true")

    args = parser.parse_args()

    require(
        engine.url.host in (
            "localhost", "127.0.0.1", "::1"
        ),
        "Only local databases are supported"
    )

    require(
        args.database not in (
            "quan_ly_tour_du_lich",
            "quan_ly_tour_du_lich_test"
        ),
        "Protected database"
    )

    with engine.connect() as conn:

        actual = conn.execute(
            text("SELECT DATABASE()")
        ).scalar_one()

        require(
            actual == args.database,
            "Database mismatch"
        )

    print("Target database:", actual)

    require(
        input("Confirm database name: ").strip()
        == actual,
        "Confirmation failed"
    )

    admin_password = getpass("Admin demo password: ")
    confirm = getpass("Confirm admin password: ")

    require(
        admin_password == confirm,
        "Admin password mismatch"
    )

    customer_password = getpass(
        "Customer demo password: "
    )

    confirm = getpass(
        "Confirm customer password: "
    )

    require(
        customer_password == confirm,
        "Customer password mismatch"
    )

    for password in (
        admin_password,
        customer_password
    ):
        require(
            8 <= len(password) <= 128,
            "Password must contain 8-128 characters"
        )

    require(
        admin_password != customer_password,
        "Use different admin and customer passwords"
    )

    with SessionLocal() as db:

        try:

            require(
                db.scalar(text("SELECT DATABASE()"))
                == args.database,
                "Database guard failed"
            )

            tables = tuple(EXPECTED) + (
                "users",
                "tour_guides"
            )

            metadata = dict(
                db.execute(text("""
                    SELECT TABLE_NAME, ENGINE
                    FROM information_schema.TABLES
                    WHERE TABLE_SCHEMA = DATABASE()
                """)).all()
            )

            require(
                all(
                    metadata.get(table) == "InnoDB"
                    for table in tables
                ),
                "Missing or non-transactional tables"
            )

            require(
                db.scalar(text("""
                    SELECT COUNT(*)
                    FROM information_schema.TRIGGERS
                    WHERE TRIGGER_SCHEMA = DATABASE()
                """)) == 0,
                "Unexpected database triggers"
            )

            def snapshot(table):
                rows = db.execute(text(
                    f"SELECT * FROM `{table}` FOR UPDATE"
                )).mappings()

                return sorted(
                    repr(sorted(dict(row).items()))
                    for row in rows
                )

            before = {
                table: snapshot(table)
                for table in tables
            }

            for table, count in EXPECTED.items():

                require(
                    len(before[table]) == count,
                    f"Unexpected records: {table}"
                )

            require(
                not before["users"],
                "Users already exist"
            )

            require(
                not before["tour_guides"],
                "Guides already exist"
            )

            print("Database protection: PASS")

            # Reuse the existing project seeder.

            users = seed_users(
                db,
                customer_password
            )

            guides = seed_guides(db)

            from app.core.security import hash_password

            admins = [
                user for user in users
                if user.role == "admin"
            ]

            require(
                len(admins) == 1,
                "Admin count mismatch"
            )

            admins[0].password_hash = hash_password(
                admin_password
            )

            db.flush()

            require(len(users) == 11, "User count mismatch")
            require(len(guides) == 10, "Guide count mismatch")

            expected_emails = {
                "admin@example.com"
            } | {
                f"customer{i:02d}@example.com"
                for i in range(1, 11)
            }

            require(
                {user.email for user in users}
                == expected_emails,
                "User email mismatch"
            )

            for user in users:

                expected_role = (
                    "admin"
                    if user.email == "admin@example.com"
                    else "customer"
                )

                expected_status = (
                    "inactive"
                    if user.email == "customer10@example.com"
                    else "active"
                )

                require(
                    user.role == expected_role
                    and user.status == expected_status
                    and user.token_version == 1,
                    "Invalid user configuration"
                )

                password = (
                    admin_password
                    if user.role == "admin"
                    else customer_password
                )

                require(
                    verify_password(
                        password,
                        user.password_hash
                    ),
                    "Password verification failed"
                )

            for guide in guides:

                expected_status = (
                    "inactive"
                    if guide.email == "guide10@example.com"
                    else "active"
                )

                require(
                    guide.status == expected_status,
                    "Invalid guide status"
                )

            require(
                len(snapshot("users")) == 11,
                "Stored user count mismatch"
            )

            require(
                len(snapshot("tour_guides")) == 10,
                "Stored guide count mismatch"
            )

            for table in EXPECTED:

                require(
                    snapshot(table) == before[table],
                    f"Protected table changed: {table}"
                )

            print("Admin accounts: 1")
            print("Customer accounts: 10")
            print("Active customers: 9")
            print("Inactive customers: 1")
            print("Guide profiles: 10")
            print("Active guides: 9")
            print("Inactive guides: 1")
            print("Password verification: PASS")
            print("Protected tables: 11")
            print("Protected records unchanged: PASS")

            if args.apply:

                db.commit()
                print("COMMIT: SUCCESS")

            else:

                db.rollback()
                print("ROLLBACK: SUCCESS")

        except Exception:

            db.rollback()
            raise

    print("Existing seeder reused: PASS")
    print("Deleted records: 0")
    print("PASS: HT.4.20D.3")


if __name__ == "__main__":
    main()