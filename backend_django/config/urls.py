from pathlib import Path
from django.conf import settings
from django.http import JsonResponse
from django.urls import include, re_path
from django.views.static import serve
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
def health_view(_request):
    return Response({"ok": True, "passwordReset": True})


def api_not_found_view(request, *_args, **_kwargs):
    return JsonResponse(
        {"message": f"API route not found: {request.method} {request.get_full_path()}"},
        status=404,
    )


uploads_root = str(Path(settings.UPLOADS_DIR))
uploads_images_root = str(Path(settings.UPLOADS_DIR) / "images")

urlpatterns = [
    re_path(r"^api/uploads/images/(?P<path>.*)$", serve, {"document_root": uploads_images_root}),
    re_path(r"^api/uploads/(?P<path>.*)$", serve, {"document_root": uploads_root}),
    re_path(r"^uploads/(?P<path>.*)$", serve, {"document_root": uploads_root}),
    re_path(r"^api/health/?$", health_view),
    re_path(r"^api/password-reset/", include("apps.accounts.password_reset_urls")),
    re_path(r"^api/auth/admin-users", include("apps.accounts.admin_users_urls")),
    re_path(r"^api/auth/admin-roles", include("apps.accounts.admin_roles_urls")),
    re_path(r"^api/auth/", include("apps.accounts.auth_urls")),
    re_path(r"^api/admin/users", include("apps.accounts.admin_users_urls")),
    re_path(r"^api/admin/logs", include("apps.accounts.admin_logs_urls")),
    re_path(r"^api/activity-logs/", include("apps.accounts.activity_logs_urls")),
    re_path(r"^api/portfolio", include("apps.portfolio.urls")),
    re_path(r"^api/settings/", include("apps.portfolio.settings_urls")),
    re_path(r"^api/jobs", include("apps.careers.jobs_urls")),
    re_path(r"^api/applications", include("apps.careers.applications_urls")),
    re_path(r"^api/enquiry", include("apps.enquiries.enquiry_urls")),
    re_path(r"^api/admin/enquiries", include("apps.enquiries.admin_enquiries_urls")),
    re_path(r"^api/admin/stats", include("apps.enquiries.admin_stats_urls")),
    re_path(r"^api/admin/leads", include("apps.crm.urls")),
    re_path(r"^api/admin/availability", include("apps.worklist.availability_urls")),
    re_path(r"^api/admin/my-availability", include("apps.worklist.my_availability_urls")),
    re_path(r"^api/admin/tasks", include("apps.worklist.tasks_urls")),
    re_path(r"^api/admin/mail-credentials", include("apps.mail_settings.urls")),
    re_path(r"^api/testimonials", include("apps.content.testimonials_urls")),
    re_path(r"^api/blog/", include("apps.content.blog_urls")),
    re_path(r"^api/.*$", api_not_found_view),
]
