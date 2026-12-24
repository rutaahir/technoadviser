from django.urls import re_path
from . import jobs_views

urlpatterns = [
    re_path(r"^/?$", jobs_views.jobs_root_view),
    re_path(r"^/all/?$", jobs_views.jobs_all_view),
    re_path(r"^/(?P<job_id>[^/]+)/status/?$", jobs_views.jobs_status_view),
    re_path(r"^/(?P<job_id>[^/]+)/?$", jobs_views.jobs_detail_view),
]
