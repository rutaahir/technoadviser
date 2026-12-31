import json
from django.db import migrations


def add_project_type_and_seed_mobile_apps(apps, schema_editor):
    with schema_editor.connection.cursor() as cur:
        cur.execute("SHOW COLUMNS FROM portfolio_projects LIKE 'project_type'")
        if not cur.fetchone():
            cur.execute(
                "ALTER TABLE portfolio_projects ADD COLUMN project_type VARCHAR(32) NOT NULL DEFAULT 'website' AFTER title"
            )

        cur.execute(
            "UPDATE portfolio_projects SET project_type = 'website' WHERE project_type IS NULL OR project_type = ''"
        )

        img = "/api/uploads/images/mobile-app-demo-screen.jpg"
        gallery = json.dumps([img, img, img])
        features = (
            "Intuitive Mobile-First UI/UX\n"
            "Real-Time Push Notifications\n"
            "Fast & Secure API Integration\n"
            "Cross-Platform iOS & Android Support"
        )
        apps_to_seed = [
            (
                "ReserveBites",
                "Food & Dining App",
                "Smart Restaurant & Food Delivery",
                "Book tables, explore curated menus, and order from top-rated restaurants with real-time delivery tracking.",
                "Flutter, Node.js, Firebase, Google Maps",
                "Mobile App, Food Delivery, Dine-in",
                1,
            ),
            (
                "Bizpot",
                "Business Directory App",
                "Local Business Discovery Platform",
                "Connect with verified enterprises, explore local services, and send instant enquiries on the go.",
                "React Native, Django, PostgreSQL, REST API",
                "Mobile App, Directory, B2B",
                2,
            ),
            (
                "Quesols",
                "Queue & Token App",
                "Smart Queue & Turn Management",
                "Book digital tokens remotely, monitor live queue status, and receive instant turn notifications.",
                "Flutter, Laravel, WebSockets, FCM",
                "Mobile App, Queue SaaS, Alerts",
                3,
            ),
            (
                "Shiuli",
                "Jewellery & CAD App",
                "Luxury Jewellery & CAD Showcase",
                "Browse bespoke jewellery collections, 3D CAD previews, and request custom designs seamlessly.",
                "React Native, Python, AWS S3, Stripe",
                "Mobile App, Luxury, E-Commerce",
                4,
            ),
            (
                "Neevethinic",
                "Fashion & D2C App",
                "Modern Ethnic Wear Shopping App",
                "Seamless D2C mobile shopping experience with curated collections, size guides, and instant UPI checkout.",
                "Flutter, WooCommerce API, Razorpay, Firebase",
                "Mobile App, Fashion, D2C",
                5,
            ),
        ]
        for title, cat, desc_title, desc, tech, tags, prio in apps_to_seed:
            cur.execute(
                "SELECT id FROM portfolio_projects WHERE LOWER(title) = LOWER(%s) AND project_type = 'mobile_app'",
                [title],
            )
            if not cur.fetchone():
                cur.execute(
                    """
                    INSERT INTO portfolio_projects
                    (title, project_type, category, description_title, description, tags, tech_stack, thumbnail_url, gallery_images, status, priority, country, features)
                    VALUES (%s, 'mobile_app', %s, %s, %s, %s, %s, %s, %s, 'published', %s, 'India', %s)
                    """,
                    [title, cat, desc_title, desc, tags, tech, img, gallery, prio, features],
                )


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.RunPython(add_project_type_and_seed_mobile_apps, noop_reverse),
    ]
