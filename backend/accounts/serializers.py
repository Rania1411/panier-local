from rest_framework import serializers
from rest_framework_simplejwt.tokens import AccessToken

from accounts.models import User
from common.api_values import ROLES, to_front
from common.serializers import StrictMixin


class RegisterSerializer(StrictMixin, serializers.Serializer):
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(
        min_length=8, max_length=128, write_only=True, trim_whitespace=False
    )
    name = serializers.CharField(min_length=2, max_length=100)
    role = serializers.ChoiceField(choices=list(ROLES))
    # The signup form has no farm fields yet, so both are optional.
    farm_name = serializers.CharField(min_length=2, max_length=100, required=False)
    wilaya = serializers.CharField(min_length=2, max_length=50, required=False)

    def validate(self, attrs):
        attrs = super().validate(attrs)
        attrs["full_name"] = attrs.pop("name")
        attrs["role"] = ROLES[attrs["role"]]
        return attrs


class LoginSerializer(StrictMixin, serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(max_length=128, trim_whitespace=False)


class UserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="full_name")
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "name", "role"]

    def get_role(self, user) -> str:
        return to_front(ROLES, user.role)


class SessionSerializer(UserSerializer):
    """What register and login return: the frontend stores this object as `user`."""

    token = serializers.SerializerMethodField()

    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + ["token"]

    def get_token(self, user) -> str:
        return str(AccessToken.for_user(user))
