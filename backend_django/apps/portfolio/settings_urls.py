from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^portfolio/?$", views.portfolio_settings_view),
    re_path(r"^home/?$", views.home_settings_view),
    re_path(r"^customer-logos/(?P<idx>[^/]+)/?$", views.customer_logos_item_view),
    re_path(r"^customer-logos/?$", views.customer_logos_view),
    re_path(r"^review-videos/(?P<idx>[^/]+)/?$", views.review_videos_item_view),
    re_path(r"^review-videos/?$", views.review_videos_view),
    re_path(r"^team-gallery/(?P<category>[^/]+)/(?P<idx>[^/]+)/?$", views.team_gallery_item_view),
    re_path(r"^team-gallery/?$", views.team_gallery_view),
    re_path(r"^products/(?P<idx>[^/]+)/?$", views.products_item_view),
    re_path(r"^products/?$", views.products_view),
]
