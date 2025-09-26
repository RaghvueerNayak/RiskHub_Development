from rest_framework import serializers
from django.utils import timezone
from ..models import UserConfig, UserConfigAudit


class UserConfigSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserConfig
        fields = '__all__'
        read_only_fields = ('config_id', 'created_on', 'modified_on')

    def create(self, validated_data):
        # Set created_on to current DateTime
        validated_data['created_on'] = timezone.now()

        # Extract necessary fields
        user_email = validated_data.get('user_email')
        module_screen = validated_data.get('module_screen')
        config_key = validated_data.get('config_key')
        created_by = validated_data.get('created_by')

        # Get existing records for the user_email, module_screen, and config_key
        existing_config = UserConfig.objects.filter(
            user_email=user_email,
            module_screen=module_screen,
            config_key=config_key
        ).first()  # Fetch the first record if it exists

        if existing_config:
            # Update existing record
            existing_config.config_value = validated_data['config_value']
            existing_config.is_active = validated_data['is_active']
            existing_config.modified_by = created_by
            existing_config.modified_on = timezone.now()
            existing_config.save()  # Save the updated object

            self.create_audit_record(existing_config, 'E')  # Log the update action
            return existing_config
        else:
            # Create a new record
            new_config = super().create(validated_data)
            self.create_audit_record(new_config, 'A')  # Log the add action
            return new_config

    def update(self, instance, validated_data):
        # Set modified_on to current DateTime
        validated_data['modified_on'] = timezone.now()

        # Update the instance with the validated data
        updated_instance = super().update(instance, validated_data)

        self.create_audit_record(updated_instance, 'E')  # Log the edit action
        return updated_instance

    def create_audit_record(self, config_data, audit_action):
        """Creates an audit log entry for a UserConfig action."""
        UserConfigAudit.objects.create(
            audit_action=audit_action,
            audit_datetime=timezone.now(),
            config_id=config_data.config_id,
            user_email=config_data.user_email,
            module_screen=config_data.module_screen,
            config_key=config_data.config_key,
            config_value=config_data.config_value,
            is_active=config_data.is_active,
            created_by=config_data.created_by,
            created_on=config_data.created_on,
            modified_by=config_data.modified_by,
            modified_on=config_data.modified_on,
        )
