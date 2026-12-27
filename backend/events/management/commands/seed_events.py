
from django.core.management.base import BaseCommand
from events.models import Event, EventCategory
from datetime import date, time
from decimal import Decimal


class Command(BaseCommand):
    help = "Add all 10 Korean and Indian events"

    def handle(self, *args, **kwargs):

        events = [
            {
                "title": "BTS concert",
                "category": "Korean - BTS",
                "description": "A special BTS concert experience for K-pop fans.",
                "date": date(2027, 1, 15),
                "price": Decimal("90999.00"),
            },
            {
                "title": "TXT concert",
                "category": "Korean - K-pop",
                "description": "An exciting TXT K-pop concert experience.",
                "date": date(2027, 1, 20),
                "price": Decimal("59999.00"),
            },
            {
                "title": "BLACKPINK concert",
                "category": "Korean - K-pop",
                "description": "An exciting BLACKPINK concert experience.",
                "date": date(2027, 1, 25),
                "price": Decimal("85999.00"),
            },
            {
                "title": "K-drama Movie Night",
                "category": "Korean - K-drama",
                "description": "Enjoy a special Korean drama movie night.",
                "date": date(2027, 2, 5),
                "price": Decimal("40999.00"),
            },
            {
                "title": "Korean Food Festival",
                "category": "Korean - Food",
                "description": "Discover delicious Korean food and culture.",
                "date": date(2027, 2, 10),
                "price": Decimal("20999.00"),
            },
            {
                "title": "Bollywood Music Night",
                "category": "Indian - Bollywood",
                "description": "Enjoy an exciting Bollywood music night.",
                "date": date(2027, 2, 15),
                "price": Decimal("6800.00"),
            },
            {
                "title": "Indian Classical Dance Show",
                "category": "Indian - Dance",
                "description": "Experience the beauty of Indian classical dance.",
                "date": date(2027, 2, 25),
                "price": Decimal("9500.00"),
            },
            {
                "title": "Holi Celebration Festival",
                "category": "Indian - Festival",
                "description": "Celebrate the colorful festival of Holi.",
                "date": date(2027, 3, 22),
                "price": Decimal("5500.00"),
            },
            {
                "title": "Indian Music Concert",
                "category": "Indian - Music",
                "description": "Enjoy a live Indian music concert.",
                "date": date(2027, 3, 25),
                "price": Decimal("7500.00"),
            },
            {
                "title": "Diwali Celebration Festival",
                "category": "Indian - Culture",
                "description": "Celebrate the festival of lights with us.",
                "date": date(2027, 10, 29),
                "price": Decimal("8999.00"),
            },
        ]

        for item in events:
            category, _ = EventCategory.objects.get_or_create(
                name=item["category"]
            )

            event, created = Event.objects.update_or_create(
                title=item["title"],
                date=item["date"],
                defaults={
                    "category": category,
                    "description": item["description"],
                    "time": time(18, 0),
                    "venue": "Nashik City",
                    "price": item["price"],
                    "capacity": 100,
                    "available_tickets": 100,
                    "is_active": True,
                },
            )

            action = "Created" if created else "Updated"
            self.stdout.write(f"{action}: {event.title}")

        self.stdout.write(
            self.style.SUCCESS("All 10 events processed successfully!")
        )
