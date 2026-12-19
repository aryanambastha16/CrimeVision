import os
import sys
import getpass
import bcrypt
import psycopg2

# =========================================================
# PROJECT ROOT PATH
# =========================================================

PROJECT_ROOT = os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))
)

sys.path.insert(0, PROJECT_ROOT)

from database.db_connection import get_connection


# =========================================================
# CREATE INITIAL ADMIN
# =========================================================

def create_admin():

    print("\n========================================")
    print("     CRIMEVISION 2.0 - ADMIN SETUP")
    print("========================================\n")

    full_name = input("Admin Full Name: ").strip()
    username = input("Admin Username: ").strip()

    if not full_name or not username:
        print("\nERROR: Name and username cannot be empty.")
        return

    if len(full_name) > 150 or len(username) > 100:
        print("\nERROR: Name or username is too long.")
        return

    password = getpass.getpass("Admin Password: ")
    confirm_password = getpass.getpass("Confirm Password: ")

    if password != confirm_password:
        print("\nERROR: Passwords do not match.")
        return

    if len(password) < 12:
        print("\nERROR: Password must contain at least 12 characters.")
        return

    password_bytes = password.encode("utf-8")

    if len(password_bytes) > 72:
        print("\nERROR: Password cannot exceed 72 bytes.")
        return

    connection = get_connection()

    if connection is None:
        print("\nERROR: Database connection failed.")
        return

    cursor = connection.cursor()

    try:

        # Check whether an Admin already exists
        cursor.execute(
            """
            SELECT officer_id
            FROM officers
            WHERE LOWER(role) = 'admin'
            LIMIT 1
            """
        )

        existing_admin = cursor.fetchone()

        if existing_admin:
            print("\nERROR: An Admin account already exists.")
            return

        # Check whether username already exists
        cursor.execute(
            """
            SELECT officer_id
            FROM officers
            WHERE LOWER(username) = LOWER(%s)
            LIMIT 1
            """,
            (username,)
        )

        existing_user = cursor.fetchone()

        if existing_user:
            print("\nERROR: This username is already registered.")
            return

        # Secure password hashing
        password_hash = bcrypt.hashpw(
            password_bytes,
            bcrypt.gensalt(rounds=12)
        ).decode("utf-8")

        # Insert Admin account
        cursor.execute(
            """
            INSERT INTO officers (
                full_name,
                username,
                password_hash,
                role,
                zone,
                is_active
            )
            VALUES (%s, %s, %s, %s, %s, TRUE)
            RETURNING officer_id
            """,
            (
                full_name,
                username,
                password_hash,
                "admin",
                "ALL"
            )
        )

        admin_id = cursor.fetchone()[0]

        connection.commit()

        print("\n========================================")
        print("       ADMIN CREATED SUCCESSFULLY!")
        print("========================================")
        print("Officer ID :", admin_id)
        print("Name       :", full_name)
        print("Username   :", username)
        print("Role       : Admin")
        print("Status     : Active")
        print("========================================\n")

    except psycopg2.IntegrityError:
        connection.rollback()
        print("\nERROR: Database constraint violation.")

    except Exception as error:
        connection.rollback()
        print("\nERROR:", error)

    finally:
        cursor.close()
        connection.close()


# =========================================================
# MAIN
# =========================================================

if __name__ == "__main__":
    create_admin()