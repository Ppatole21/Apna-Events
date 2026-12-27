
# ==============================
# DJANGO IMPORTS
# ==============================

from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import transaction
from django.db.models import Count, Sum, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone

# ==============================
# DJANGO REST FRAMEWORK IMPORTS
# ==============================

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import (
    AllowAny,
    IsAdminUser,
    IsAuthenticated
)
from rest_framework.generics import (
    ListAPIView,
    RetrieveAPIView,
    CreateAPIView,
    UpdateAPIView,
    DestroyAPIView
)

# ==============================
# JWT IMPORTS
# ==============================

from rest_framework_simplejwt.tokens import RefreshToken

# ==============================
# LOCAL IMPORTS
# ==============================

from .serializers import (
    UserRegistrationSerializer,
    EventSerializer,
    EventCategorySerializer,
    BookingSerializer,
    AdminBookingSerializer
)

from .models import Event, EventCategory, Booking, Visitor



# ==============================
# ADMIN LOGIN API
# ==============================

class AdminLoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is None:
            return Response(
                {'error': 'Invalid username or password'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active or not user.is_staff:
            return Response(
                {'error': 'Admin access denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        refresh = RefreshToken.for_user(user)

        return Response({
            'message': 'Admin login successful',
            'username': user.username,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_200_OK)

# ==============================
# ADMIN CHANGE PASSWORD API
# ==============================

class AdminChangePasswordView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        new_password = request.data.get('new_password')
        confirm_password = request.data.get('confirm_password')

        if not new_password or not confirm_password:
            return Response(
                {'error': 'Both password fields are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if new_password != confirm_password:
            return Response(
                {'error': 'Passwords do not match.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(new_password) < 8:
            return Response(
                {'error': 'Password must contain at least 8 characters.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        request.user.set_password(new_password)
        request.user.save()

        return Response(
            {'message': 'Password changed successfully.'},
            status=status.HTTP_200_OK
        )


# ==============================
# USER REGISTRATION API
# ==============================


class UserRegistrationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.save()

            return Response({
                'message': 'User registered successfully!',
                'username': user.username
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# ==============================
# USER LOGIN API
# ==============================

class UserLoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

   
    def post(self, request):

        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return Response(
                {'error': 'Username and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            request,
            username=username.strip(),
            password=password
        )

        if user is None:
            return Response(
                {'error': 'Invalid username or password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active:
            return Response(
                {'error': 'This account is inactive.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if user.is_staff or user.is_superuser:
            return Response(
                {'error': 'Please use the Admin Login page.'},
                status=status.HTTP_403_FORBIDDEN
            )

        refresh = RefreshToken.for_user(user)

        return Response({
            'message': 'User login successful!',
            'username': user.username,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_200_OK)


# ==============================
# USER PROFILE API
# ==============================

class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.is_staff or user.is_superuser:
            return Response(
                {'error': 'This page is only for normal users.'},
                status=status.HTTP_403_FORBIDDEN
            )

        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'date_joined': user.date_joined,
        }, status=status.HTTP_200_OK)


# ==============================
# WEBSITE VISITOR TRACKING API
# ==============================

class TrackVisitorView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        session_key = request.data.get('session_key')
        page_visited = request.data.get('page_visited', '/')

        if not session_key:
            return Response(
                {'error': 'Session ID is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        Visitor.objects.create(
            session_key=session_key,
            page_visited=page_visited
        )

        return Response(
            {'message': 'Website visit recorded successfully!'},
            status=status.HTTP_201_CREATED
        )


# ==============================
# ADMIN VISITOR STATISTICS API
# ==============================

class AdminVisitorStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        today = timezone.localdate()

        total_visits = Visitor.objects.count()

        today_visits = Visitor.objects.filter(
            visited_at__date=today
        ).count()

        unique_visitors = Visitor.objects.values(
            'session_key'
        ).distinct().count()

        popular_pages = list(
            Visitor.objects.values('page_visited')
            .annotate(total=Count('id'))
            .order_by('-total')[:5]
        )

        return Response({
            'total_visits': total_visits,
            'today_visits': today_visits,
            'unique_visitors': unique_visitors,
            'popular_pages': popular_pages
        })


# ==============================
# ADMIN DASHBOARD STATISTICS API
# ==============================

class AdminDashboardStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):

        today = timezone.localdate()

        # EVENT STATISTICS
        total_events = Event.objects.count()

        active_events = Event.objects.filter(
            is_active=True
        ).count()

        inactive_events = Event.objects.filter(
            is_active=False
        ).count()

        available_tickets = Event.objects.filter(
            is_active=True
        ).aggregate(
            total=Sum('available_tickets')
        )['total'] or 0

        # BOOKING STATISTICS
        total_bookings = Booking.objects.count()

        confirmed_bookings = Booking.objects.filter(
            status='CONFIRMED'
        ).count()

        cancelled_bookings = Booking.objects.filter(
            status='CANCELLED'
        ).count()

        # REVENUE STATISTICS
        total_revenue = Booking.objects.filter(
            status='CONFIRMED'
        ).aggregate(
            total=Sum('total_price')
        )['total'] or 0

        # USER STATISTICS
        total_users = User.objects.filter(
            is_staff=False,
            is_superuser=False
        ).count()

        # VISITOR STATISTICS
        total_visits = Visitor.objects.count()

        today_visits = Visitor.objects.filter(
            visited_at__date=today
        ).count()

        unique_visitors = Visitor.objects.values(
            'session_key'
        ).distinct().count()

        # MOST VISITED PAGES
        popular_pages = list(
            Visitor.objects.values('page_visited')
            .annotate(total=Count('id'))
            .order_by('-total')[:5]
        )

        return Response({
            'total_events': total_events,
            'active_events': active_events,
            'inactive_events': inactive_events,
            'available_tickets': available_tickets,

            'total_bookings': total_bookings,
            'confirmed_bookings': confirmed_bookings,
            'cancelled_bookings': cancelled_bookings,

            'total_revenue': float(total_revenue),

            'total_users': total_users,

            'total_visits': total_visits,
            'today_visits': today_visits,
            'unique_visitors': unique_visitors,

            'popular_pages': popular_pages
        }, status=status.HTTP_200_OK)


# ==============================
# EVENT LIST API
# ==============================

class EventListView(ListAPIView):
    serializer_class = EventSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        events = Event.objects.filter(is_active=True)

        # Search by event title or venue
        search = self.request.query_params.get('search')

        if search:
            events = events.filter(
                Q(title__icontains=search) |
                Q(venue__icontains=search)
            )

        # Filter by category ID
        category = self.request.query_params.get('category')

        if category:
            events = events.filter(category_id=category)

        # Filter by event date
        event_date = self.request.query_params.get('date')

        if event_date:
            events = events.filter(date=event_date)

        return events.order_by('date', 'time')

# ==============================
# EVENT CATEGORY LIST API
# ==============================

class EventCategoryListView(ListAPIView):
    serializer_class = EventCategorySerializer
    queryset = EventCategory.objects.all().order_by('name')
    permission_classes = [AllowAny]

# ==============================
# EVENT DETAILS API
# ==============================

class EventDetailView(RetrieveAPIView):
    serializer_class = EventSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Event.objects.filter(is_active=True)


# ==============================
# EVENT CREATE API
# ADMIN ONLY
# ==============================

class EventCreateView(CreateAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsAdminUser]


# ==============================
# EVENT UPDATE API
# ADMIN ONLY
# ==============================

class EventUpdateView(UpdateAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsAdminUser]


# ==============================
# EVENT DELETE / DEACTIVATE API
# ADMIN ONLY
# ==============================

class EventDeactivateView(DestroyAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsAdminUser]

    def destroy(self, request, *args, **kwargs):
        event = self.get_object()

        # Deactivate instead of permanently deleting
        event.is_active = False
        event.save(update_fields=['is_active'])

        return Response(
            {
                'message': 'Event deactivated successfully!',
                'event_id': event.id,
                'is_active': event.is_active
            },
            status=status.HTTP_200_OK
        )
# ==============================
# CREATE TICKET BOOKING API
# ==============================

class CreateBookingView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.is_staff or request.user.is_superuser:
            return Response(
                {"error": "Admin accounts cannot book tickets."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = BookingSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        quantity = serializer.validated_data["quantity"]
        event_id = serializer.validated_data["event"].pk

        with transaction.atomic():
            event = get_object_or_404(
                Event.objects.select_for_update(),
                pk=event_id
            )

            if not event.is_active:
                return Response(
                    {"error": "This event is not available."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if event.date < timezone.localdate():
                return Response(
                    {"error": "This event has already passed."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if quantity > event.available_tickets:
                return Response(
                    {"error": "Not enough tickets available."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            booking = Booking.objects.create(
                user=request.user,
                event=event,
                quantity=quantity,
                total_price=event.price * quantity,
                status="CONFIRMED"
            )

            event.available_tickets -= quantity
            event.save(update_fields=["available_tickets"])

        return Response(
            {
                "message": "Booking successful!",
                "booking": BookingSerializer(booking).data
            },
            status=status.HTTP_201_CREATED
        )


# ==============================
# VIEW MY BOOKINGS API
# ==============================

class MyBookingsView(ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).select_related("event").order_by("-booked_at")

# ==============================
# BOOKING DETAILS API
# ==============================

class BookingDetailView(RetrieveAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "booking_id"
    lookup_url_kwarg = "booking_id"

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).select_related("event")


# ==============================
# CANCEL BOOKING API
# ==============================

class CancelBookingView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id):
        if request.user.is_staff or request.user.is_superuser:
            return Response(
                {"error": "Admin accounts cannot cancel user bookings here."},
                status=status.HTTP_403_FORBIDDEN
            )

        with transaction.atomic():
            booking = get_object_or_404(
                Booking.objects.select_for_update(),
                booking_id=booking_id,
                user=request.user
            )

            if booking.status == "CANCELLED":
                return Response(
                    {"error": "This booking is already cancelled."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            event = get_object_or_404(
                Event.objects.select_for_update(),
                pk=booking.event_id
            )

            booking.status = "CANCELLED"
            booking.save(update_fields=["status"])

            event.available_tickets += booking.quantity
            event.save(update_fields=["available_tickets"])

        return Response(
            {
                "message": "Booking cancelled successfully.",
                "booking": BookingSerializer(booking).data
            },
            status=status.HTTP_200_OK
        )


# ==============================
# ADMIN VIEW ALL BOOKINGS API
# ==============================

class AdminBookingListView(ListAPIView):
    serializer_class = AdminBookingSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return Booking.objects.select_related(
            "user",
            "event"
        ).order_by("-booked_at")