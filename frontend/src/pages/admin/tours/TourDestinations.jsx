import RelationManager from "@/components/admin/RelationManager";
import destinationService from "@/services/destinationService";
import tourDestinationService from "@/services/tourDestinationService";

export default function TourDestinations({ tour }) {
  return (
    <RelationManager
      title="Điểm đến"
      itemKey="destination_id"
      ordered
      load={() =>
        tourDestinationService.getAdminTourDestinations(tour.id)
      }
      loadOptions={() =>
        destinationService.getDestinations()
      }
      optionLabel={item =>
        `${item.name} - ${item.province}`
      }
      add={(destinationId, visitOrder) =>
        tourDestinationService.addDestination(tour.id, {
          destination_id: destinationId,
          visit_order: visitOrder,
        })
      }
      update={(row, visitOrder) =>
        tourDestinationService.updateVisitOrder(
          tour.id,
          row.destination_id,
          { visit_order: visitOrder }
        )
      }
      remove={row =>
        tourDestinationService.removeDestination(
          tour.id,
          row.destination_id
        )
      }
    />
  );
}
