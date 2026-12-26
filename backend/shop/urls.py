from django.urls import path

from shop import views

urlpatterns = [
    path("cart", views.cart),
    path("cart/items", views.add_item),
    path("cart/items/<int:item_id>", views.cart_item),
    path("orders", views.orders),
    path("orders/<int:order_id>", views.order_detail),
    path("sub-orders", views.sub_orders),
    path("sub-orders/<int:sub_order_id>", views.sub_order_detail),
    # Old addresses, still working
    path("producer/sub-orders", views.sub_orders),
    path("producer/sub-orders/<int:sub_order_id>", views.sub_order_detail),
    path("producer/sub-orders/<int:sub_order_id>/status", views.sub_order_status),
]
