from django.core.management.base import BaseCommand, CommandError
from django.db import connection
from core.hasher import hash_password


class Command(BaseCommand):
    help = "Create or update the superadmin user in admin_users (parity with api/seed/createAdmin.js)."

    def add_arguments(self, parser):
        parser.add_argument("email", type=str)
        parser.add_argument("password", type=str)

    def handle(self, *args, **options):
        email = options["email"].strip()
        password = options["password"]
        if not email or not password:
            raise CommandError("Usage: python manage.py seed_admin <email> <password>")

        hashed = hash_password(password)
        with connection.cursor() as cur:
            cur.execute(
                """
                INSERT INTO admin_users (email, password, username, full_name, role)
                VALUES (%s, %s, 'admin', 'Bhargav Mehta', 'superadmin')
                ON DUPLICATE KEY UPDATE
                  password = VALUES(password),
                  username = IFNULL(NULLIF(TRIM(username), ''), 'admin'),
                  full_name = IFNULL(NULLIF(TRIM(full_name), ''), 'Bhargav Mehta'),
                  role = 'superadmin'
                """,
                [email, hashed],
            )
        self.stdout.write(self.style.SUCCESS(f"Admin user ready: {email}"))
