
from django.contrib import admin
from django.urls import path

from rest_framework_simplejwt.views import TokenRefreshView

# Swagger / OpenAPI imports
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)

from events.views import (
    AdminLoginView,
    AdminChangePasswordView,
    AdminBookingListView,
    UserRegistrationView,
    UserLoginView,
    UserProfileView,
    TrackVisitorView,
    AdminVisitorStatsView,
    AdminDashboardStatsView,
    EventListView,
    EventCategoryListView,
    EventDetailView,
    EventCreateView,
    EventUpdateView,
    EventDeactivateView,
    CreateBookingView,
    MyBookingsView,
    BookingDetailView,
    CancelBookingView,
)


urlpatterns = [

    # Django Admin
    path('admin/', admin.site.urls),

    # ==============================
    # SWAGGER / OPENAPI DOCUMENTATION
    # ==============================

    # OpenAPI Schema
    path(
        'api/schema/',
        SpectacularAPIView.as_view(),
        name='schema'
    ),

    # Swagger UI
    path(
        'swagger/',
        SpectacularSwaggerView.as_view(url_name='schema'),
        name='swagger-ui'
    ),

    # ReDoc Documentation
    path(
        'redoc/',
        SpectacularRedocView.as_view(url_name='schema'),
        name='redoc'
    ),

    # ==============================
    # ADMIN APIs
    # ==============================

    path(
        'api/admin/login/',
        AdminLoginView.as_view(),
        name='admin-login'
    ),

    path(
        'api/admin/change-password/',
        AdminChangePasswordView.as_view(),
        name='admin-change-password'
    ),

    path(
        'api/admin/visitor-stats/',
        AdminVisitorStatsView.as_view(),
        name='admin-visitor-stats'
    ),

    path(
        'api/admin/dashboard-stats/',
        AdminDashboardStatsView.as_view(),
        name='admin-dashboard-stats'
    ),

    path(
        'api/admin/bookings/',
        AdminBookingListView.as_view(),
        name='admin-bookings'
    ),

    # ==============================
    # EVENT APIs
    # ==============================

    path(
        'api/events/',
        EventListView.as_view(),
        name='event-list'
    ),

    path(
        'api/event-categories/',
        EventCategoryListView.as_view(),
        name='event-category-list'
    ),

    path(
        'api/events/create/',
        EventCreateView.as_view(),
        name='event-create'
    ),

    path(
        'api/events/<int:pk>/',
        EventDetailView.as_view(),
        name='event-detail'
    ),

    path(
        'api/events/<int:pk>/update/',
        EventUpdateView.as_view(),
        name='event-update'
    ),

    path(
        'api/events/<int:pk>/deactivate/',
        EventDeactivateView.as_view(),
        name='event-deactivate'
    ),

    # ==============================
    # USER APIs
    # ==============================

    path(
        'api/user/register/',
        UserRegistrationView.as_view(),
        name='user-register'
    ),

    path(
        'api/user/login/',
        UserLoginView.as_view(),
        name='user-login'
    ),

    path(
        'api/user/profile/',
        UserProfileView.as_view(),
        name='user-profile'
    ),

    # ==============================
    # BOOKING APIs
    # ==============================

    path(
        'api/bookings/create/',
        CreateBookingView.as_view(),
        name='booking-create'
    ),

    path(
        'api/bookings/',
        MyBookingsView.as_view(),
        name='my-bookings'
    ),

    path(
        'api/bookings/<uuid:booking_id>/',
        BookingDetailView.as_view(),
        name='booking-detail'
    ),

    path(
        'api/bookings/<uuid:booking_id>/cancel/',
        CancelBookingView.as_view(),
        name='booking-cancel'
    ),

    # ==============================
    # WEBSITE VISITOR TRACKING
    # ==============================

    path(
        'api/track-visitor/',
        TrackVisitorView.as_view(),
        name='track-visitor'
    ),

    # ==============================
    # JWT TOKEN REFRESH
    # ==============================

    path(
        'api/token/refresh/',
        TokenRefreshView.as_view(),
        name='token-refresh'
    ),
]
