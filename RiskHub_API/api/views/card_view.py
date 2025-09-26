from django.db import transaction
import logging
from rest_framework.response import Response
from rest_framework import viewsets,status
from rest_framework.decorators import action
from ..serializers import CardSerializer
from ..models import CardConfig,CardValue
from django.utils.dateparse import parse_date
from decimal import Decimal

# Configure logging
logger = logging.getLogger(__name__)

# Create your views here.
class CardViewSet(viewsets.ModelViewSet):
    queryset = CardConfig.objects.all()
    serializer_class = CardSerializer

    def create(self, request, *args, **kwargs):
        with transaction.atomic():
            try:
                serializer = self.get_serializer(data=request.data)
                serializer.is_valid(raise_exception=True)
                self.perform_create(serializer)
                logger.info("Card data created successfully.")
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except Exception as e:
                logger.error(f"Error creating Card data: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        with transaction.atomic():
            try:
                serializer = self.get_serializer(instance, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                self.perform_update(serializer)
                logger.info("Card data updated successfully.")
                return Response(serializer.data, status=status.HTTP_200_OK)
            except Exception as e:
                logger.error(f"Error updating Card data: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        with transaction.atomic():
            try:
                instance.delete()
                logger.info("Card data deleted successfully.")
                return Response(status=status.HTTP_204_NO_CONTENT)
            except Exception as e:
                logger.error(f"Error deleting Card data: {e}")
                return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])  # ✅ Custom action added here
    @transaction.atomic
    def bulk_update_is_selected(self, request):
        """
        Custom method to update `is_selected` field.
        - Takes a list of IDs from request.
        - Sets `is_selected=True` for given IDs.
        - Sets `is_selected=False` for all other records.
        """
        try:
            selected_ids = request.data.get("card_ids", [])

            if not isinstance(selected_ids, list):
                return Response({"error": "selected_ids must be a list"}, status=status.HTTP_400_BAD_REQUEST)

            # Update selected cards
            updated_selected = CardConfig.objects.filter(card_id__in=selected_ids).update(is_selected=True)

            # Update remaining cards
            updated_unselected = CardConfig.objects.exclude(card_id__in=selected_ids).update(is_selected=False)

            logger.info(f"Updated {updated_selected} selected cards, {updated_unselected} unselected cards.")

            return Response(
                {"message": "Cards updated successfully", "selected": updated_selected,
                 "unselected": updated_unselected},
                status=status.HTTP_200_OK
            )

        except Exception as e:
            logger.error(f"Error in bulk update of is_selected: {e}")
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def get_card_values(self, request):
        """
        Custom action to get all card values for a filtered date.
        Query Params:
        - eff_date (YYYY-MM-DD, required)

        Returns:
        - List of card values with metadata.
        """
        try:
            eff_date = request.query_params.get("eff_date")

            if not eff_date:
                return Response({"error": "eff_date is required"}, status=status.HTTP_400_BAD_REQUEST)

            eff_date = parse_date(eff_date)
            if eff_date is None:
                return Response({"error": "Invalid date format. Use YYYY-MM-DD"}, status=status.HTTP_400_BAD_REQUEST)

            # Fetch all card configurations
            cards = CardConfig.objects.all()

            # Fetch card values for the given date
            card_values = {cv.card_id_id: cv.value for cv in CardValue.objects.filter(eff_date=eff_date)}
            print(f'eff date {eff_date}')
            print(f'card values {card_values}')
            # Construct response
            result = []
            for card in cards:
                card_value = card_values.get(card.card_id, Decimal(0))  # Default to 0 if no value exists

                result.append({
                    "backgroundColor": card.background_color or "#FFFFFF",  # Default to white
                    "cardId": card.card_id,
                    "isselected": card.is_selected,
                    "seq_number": card.seq_number,
                    "title": card.title,
                    "value": f"{card_value:,.2f} M",  # Format as Million with 2 decimals,
                    "font_color":card.font_color or "#FFFFFF" # Default to white,
                })

            return Response(result, status=status.HTTP_200_OK)

        except Exception as e:
            logger.error(f"Error retrieving card values: {e}")
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

