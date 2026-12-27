
from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Event, EventCategory, Booking

User = get_user_model()


# ==============================
# USER REGISTRATION SERIALIZER
# ==============================

class UserRegistrationSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"]
        )

        user.is_staff = False
        user.is_superuser = False
        user.save()

        return user


# ==============================
# EVENT CATEGORY SERIALIZER
# ==============================

class EventCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = EventCategory
        fields = ["id", "name", "description"]


# ==============================
# EVENT SERIALIZER
# ==============================

class EventSerializer(serializers.ModelSerializer):

    # Category ID is used when creating or updating an event.
    category = serializers.PrimaryKeyRelatedField(
        queryset=EventCategory.objects.all(),
        allow_null=True,
        required=False
    )

    # Category name is displayed in the frontend.
    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = Event

        fields = [
            "id",
            "category",
            "category_name",
            "title",
            "description",
            "date",
            "time",
            "venue",
            "price",
            "capacity",
            "available_tickets",
            "is_active",
            "created_at"
        ]

        read_only_fields = ["id", "created_at"]

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Ticket price cannot be negative."
            )
        return value

    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Event capacity must be at least 1."
            )
        return value

    def validate_available_tickets(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Available tickets cannot be negative."
            )
        return value

    def validate(self, data):

        capacity = data.get(
            "capacity",
            self.instance.capacity if self.instance else None
        )

        available = data.get(
            "available_tickets",
            self.instance.available_tickets if self.instance else None
        )

        if (
            capacity is not None
            and available is not None
            and available > capacity
        ):
            raise serializers.ValidationError({
                "available_tickets":
                "Available tickets cannot exceed event capacity."
            })

        return data


# ==============================
# BOOKING SERIALIZER
# ==============================

class BookingSerializer(serializers.ModelSerializer):

    event_title = serializers.CharField(
        source="event.title",
        read_only=True
    )

    event_venue = serializers.CharField(
        source="event.venue",
        read_only=True
    )

    class Meta:
        model = Booking

        fields = [
            "booking_id",
            "user",
            "event",
            "event_title",
            "event_venue",
            "quantity",
            "total_price",
            "status",
            "booked_at"
        ]

        read_only_fields = [
            "booking_id",
            "user",
            "total_price",
            "status",
            "booked_at"
        ]

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Ticket quantity must be greater than zero."
            )
        return value


# ==============================
# ADMIN BOOKING SERIALIZER
# ==============================

class AdminBookingSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source="user.username",
        read_only=True
    )

    email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    event_title = serializers.CharField(
        source="event.title",
        read_only=True
    )

    event_venue = serializers.CharField(
        source="event.venue",
        read_only=True
    )

    class Meta:
        model = Booking

        fields = [
            "booking_id",
            "user",
            "username",
            "email",
            "event",
            "event_title",
            "event_venue",
            "quantity",
            "total_price",
            "status",
            "booked_at"
        ]
