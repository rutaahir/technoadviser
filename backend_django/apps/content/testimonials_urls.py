from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/?$", views.testimonials_root_view),
    re_path(r"^/all/?$", views.testimonials_all_view),
    re_path(r"^/upload/?$", views.testimonials_upload_view),
    re_path(r"^/(?P<item_id>[^/]+)/?$", views.testimonials_detail_view),
]
