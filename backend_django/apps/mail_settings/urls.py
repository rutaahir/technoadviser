from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/(?P<cred_id>[^/]+)/default/?$", views.mail_credentials_default_view),
    re_path(r"^/(?P<cred_id>[^/]+)/?$", views.mail_credentials_detail_view),
    re_path(r"^/?$", views.mail_credentials_list_create_view),
]
