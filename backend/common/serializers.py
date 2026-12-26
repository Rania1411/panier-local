from rest_framework import serializers


class StrictMixin:
    """Refuse unknown fields, so a typo or an injected "producer_id" is visible."""

    def validate(self, attrs):
        unknown = set(getattr(self, "initial_data", {})) - set(self.fields)
        if unknown:
            raise serializers.ValidationError({name: "Unknown field" for name in unknown})
        return super().validate(attrs)


class DetailSerializer(serializers.Serializer):
    detail = serializers.CharField()
