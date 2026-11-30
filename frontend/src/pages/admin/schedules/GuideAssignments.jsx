import RelationManager from "@/components/admin/RelationManager";
import guideService from "@/services/guideService";
import guideAssignmentService from "@/services/guideAssignmentService";

export default function GuideAssignments({ schedule }) {
  return (
    <RelationManager
      title="Phân công HDV"
      itemKey="guide_id"
      allowAdd={schedule.status !== "cancelled"}
      load={async () => {
        const response = await guideAssignmentService.getAssignments();

        return {
          data: response.data.filter(
            row => row.schedule_id === schedule.id
          ),
        };
      }}
      loadOptions={() =>
        guideService.getAllGuides()
      }
      optionLabel={item =>
        `${item.full_name}${item.status === "inactive" ? " (Ngừng hoạt động)" : ""}`
      }
      add={guideId =>
        guideAssignmentService.createAssignment({
          schedule_id: schedule.id,
          guide_id: guideId,
        })
      }
      remove={row =>
        guideAssignmentService.deleteAssignment(row.id)
      }
    />
  );
}
