from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/(?P<task_id>[^/]+)/status/?$", views.tasks_status_view),
    re_path(r"^/(?P<task_id>[^/]+)/?$", views.tasks_detail_view),
    re_path(r"^/?$", views.tasks_list_create_view),
]
