import logging
from rest_framework import serializers
from ..models import AppModule #,ModuleContainer,Component
from django.utils.timezone import now

# Configure logging
logger = logging.getLogger(__name__)

# # Create a model serializer
# class ComponentSerializer(serializers.ModelSerializer):
#     class Meta:
#         model=Component
#         fields='__all__'
#         read_only_fields = ['container_id']
#
# class ContainerSerializer(serializers.ModelSerializer):
#     component = ComponentSerializer(required=False)  # allow empty components
#     class Meta:
#         model=ModuleContainer
#         fields='__all__'
#         read_only_fields = ['module_id']

class AppModuleSerializer(serializers.ModelSerializer):
    #containers = ContainerSerializer(many=True, required=False)  # Nested containers
    class Meta:
        model=AppModule
        fields='__all__'
        read_only_fields = ['module_id','created_on','modified_on']

    def create(self, validated_data):
        containers_data = validated_data.pop('containers', [])

        # Set created_on timestamp
        validated_data['created_on'] = now()

        app_module_data = AppModule.objects.create(**validated_data)
        # for container_data in containers_data:
        #
        #     # Set created_on for container
        #     container_data['created_on'] = now()
        #
        #     component_data = container_data.pop('component', None)
        #     container = ModuleContainer.objects.create(module_id=app_module_data, **container_data)
        #     if component_data:
        #
        #         # Set created_on for component
        #         component_data['created_on'] = now()
        #
        #         Component.objects.create(container_id=container, **component_data)
        return app_module_data

    def update(self, instance, validated_data):
        containers_data = validated_data.pop('containers', [])

        instance.module_name = validated_data.get('module_name', instance.module_name)
        instance.user_friendly_name = validated_data.get('user_friendly_name', instance.user_friendly_name)
        instance.module_type = validated_data.get('module_type', instance.module_type)
        instance.screen_title = validated_data.get('screen_title', instance.screen_title)
        instance.screen_title_icon = validated_data.get('screen_title_icon', instance.screen_title_icon)
        instance.screen_subtitle = validated_data.get('screen_subtitle', instance.screen_subtitle)
        instance.screen_sequence = validated_data.get('screen_sequence', instance.screen_sequence)
        instance.supported_security = validated_data.get('supported_security', instance.supported_security)
        instance.enabled = validated_data.get('enabled', instance.enabled)
        instance.modified_by = validated_data.get('modified_by', instance.modified_by)
        instance.modified_on = now()
        instance.layout=validated_data.get('layout', instance.layout)
        instance.save()

        # existing_containers = {c.container_id: c for c in instance.containers.all()}
        # new_containers = []
        #
        # for container_data in containers_data:
        #     container_id = container_data.get('container_id', None)
        #     component_data = container_data.pop('component', None)
        #
        #     if container_id and container_id in existing_containers:
        #         container = existing_containers.pop(container_id)
        #         for key, value in container_data.items():
        #             setattr(container, key, value)
        #         container.modified_on = now()  # Update modified_on
        #         container.save()
        #
        #         if component_data:
        #             component, created = Component.objects.get_or_create(container=container)
        #             logger.log(f'component {component}')
        #             for key, value in component_data.items():
        #                 setattr(component, key, value)
        #
        #             component.modified_on = now()  # Update modified_on
        #             component.save()
        #
        #     else:
        #         container_data['created_on'] = now()  # Set created_on for new container
        #         container = ModuleContainer.objects.create(module_id=instance, **container_data)
        #         if component_data:
        #             component_data['created_on'] = now()  # Set created_on for new component
        #             Component.objects.create(container_id=container, **component_data)
        #
        #     new_containers.append(container)
        #
        # # Delete removed containers and their components
        # for container in existing_containers.values():
        #     container.delete()

        return instance