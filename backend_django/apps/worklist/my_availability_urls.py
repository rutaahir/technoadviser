from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/(?P<entry_id>[^/]+)/?$", views.my_availability_detail_view),
    re_path(r"^/?$", views.my_availability_list_create_view),
]
