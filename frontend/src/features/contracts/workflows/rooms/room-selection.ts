import type { Dispatch, SetStateAction } from "react";
import type { WorkspaceRecords } from "../../state/WorkspaceRecordsProvider";
import type { WorkflowForm } from "../../state/views";

export function getRoomSelection(
  rawRoomsData: WorkspaceRecords["rawRoomsData"],
  selectedItem: WorkflowForm | null,
  formData: WorkflowForm,
  setFormData: Dispatch<SetStateAction<WorkflowForm>>,
) {
  const uniqueBranches = Array.from(
    new Map(
      (rawRoomsData.rooms || [])
        .filter((r) => r.ma_cn)
        .map((r) => [r.ma_cn, r.ten_cn || r.ma_cn]),
    ),
  ).map(([ma_cn, ten_cn]) => ({ ma_cn, ten_cn }));

  const filteredRoomsForSchedule = (rawRoomsData.rooms || []).filter((room) => {
    const query = (formData.searchQuery || "").trim().toLowerCase();
    if (query) {
      const matchRoomNo = room.so_phong
        ? room.so_phong.toLowerCase().includes(query)
        : false;
      const matchRoomId = room.ma_phong
        ? room.ma_phong.toLowerCase().includes(query)
        : false;
      if (!matchRoomNo && !matchRoomId) return false;
    }

    const branchCode = formData.filterBranch || "Tất cả";
    if (branchCode !== "Tất cả" && room.ma_cn !== branchCode) return false;

    const gender = formData.filterGender || "Tất cả";
    if (
      gender !== "Tất cả" &&
      room.gioi_tinh_cho_phep !== gender &&
      room.gioi_tinh_cho_phep !== "Tất cả"
    )
      return false;

    if (room.trang_thai !== "Trống") return false;
    return true;
  });

  const filteredBedsForSchedule = (rawRoomsData.beds || []).filter((bed) => {
    const room = (rawRoomsData.rooms || []).find(
      (r) => r.ma_phong === bed.ma_phong,
    );
    if (!room) return false;
    if (bed.trang_thai !== "Trống") return false;
    if (["Bảo trì", "Đang xử lý", "Đã đặt"].includes(room.trang_thai))
      return false;

    const query = (formData.searchQuery || "").trim().toLowerCase();
    if (query) {
      const bedKey = `${bed.ma_phong}-${bed.stt_giuong}`.toLowerCase();
      const matchBedKey = bedKey.includes(query);
      const matchBedNo = `g${bed.stt_giuong}`.includes(query);
      const matchRoomNo = room.so_phong
        ? room.so_phong.toLowerCase().includes(query)
        : false;
      const matchRoomId = room.ma_phong
        ? room.ma_phong.toLowerCase().includes(query)
        : false;
      if (!matchBedKey && !matchBedNo && !matchRoomNo && !matchRoomId)
        return false;
    }

    const branchCode = formData.filterBranch || "Tất cả";
    if (branchCode !== "Tất cả" && room.ma_cn !== branchCode) return false;

    const gender = formData.filterGender || "Tất cả";
    if (
      gender !== "Tất cả" &&
      room.gioi_tinh_cho_phep !== gender &&
      room.gioi_tinh_cho_phep !== "Tất cả"
    )
      return false;

    return true;
  });

  const scheduledRooms = (selectedItem?.rawRooms || []).map((rr: any) => {
    const fullRoom = (rawRoomsData.rooms || []).find(
      (r) => r.ma_phong === rr.ma_phong,
    );
    return {
      ma_phong: rr.ma_phong,
      so_phong: rr.so_phong,
      gioi_tinh_cho_phep: fullRoom?.gioi_tinh_cho_phep || "Tất cả",
      gia_thue_nguyen_phong: fullRoom?.gia_thue_nguyen_phong || 0,
    };
  });

  const scheduledBeds = (selectedItem?.rawRooms || []).flatMap((rr: any) => {
    return (rr.beds || []).map((stt: string) => {
      const fullBed = (rawRoomsData.beds || []).find(
        (b) => b.ma_phong === rr.ma_phong && String(b.stt_giuong) === stt,
      );
      return {
        ma_phong: rr.ma_phong,
        stt_giuong: Number(stt),
        gia_thue_giuong: fullBed?.gia_thue_giuong || 0,
      };
    });
  });

  const toggleItemSelection = (itemKey: string) => {
    const current = formData.selectedItems || [];
    let updated;
    if (current.includes(itemKey)) {
      updated = current.filter((k: string) => k !== itemKey);
    } else {
      updated = [...current, itemKey];
    }

    // Map selected keys to unique room IDs for backend
    const roomIds = Array.from(
      new Set(
        updated.map((k: string) => {
          if (k.includes("-")) {
            return k.split("-")[0]; // extract ma_phong from "ma_phong-stt_giuong"
          }
          return k;
        }),
      ),
    );

    // Create user-friendly display string
    const displayList = updated.map((k: string) => {
      if (k.includes("-")) {
        const [maPhong, sttGiuong] = k.split("-");
        const room = (rawRoomsData.rooms || []).find(
          (r) => r.ma_phong === maPhong,
        );
        return `Giường G${sttGiuong} (${room?.so_phong || maPhong})`;
      } else {
        const room = (rawRoomsData.rooms || []).find((r) => r.ma_phong === k);
        return `Phòng ${room?.so_phong || k}`;
      }
    });

    setFormData({
      ...formData,
      selectedItems: updated,
      roomIds: roomIds,
      roomsInput: displayList.join(", "),
    });
  };

  const toggleSelectionIds = (itemKey: string) => {
    const current = formData.selectionIds || [];
    let updated;
    if (current.includes(itemKey)) {
      updated = current.filter((k: string) => k !== itemKey);
    } else {
      updated = [...current, itemKey];
    }

    // Create user-friendly display string
    const displayList = updated.map((k: string) => {
      if (k.includes("-")) {
        const [maPhong, sttGiuong] = k.split("-");
        const room = (rawRoomsData.rooms || []).find(
          (r) => r.ma_phong === maPhong,
        );
        return `Giường G${sttGiuong} (${room?.so_phong || maPhong})`;
      } else {
        const room = (rawRoomsData.rooms || []).find((r) => r.ma_phong === k);
        return `Phòng ${room?.so_phong || k}`;
      }
    });

    setFormData({
      ...formData,
      selectionIds: updated,
      selectionInput: displayList.join(", "),
    });
  };

  return {
    uniqueBranches,
    filteredRoomsForSchedule,
    filteredBedsForSchedule,
    scheduledRooms,
    scheduledBeds,
    toggleItemSelection,
    toggleSelectionIds,
  };
}
