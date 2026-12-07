"use client";

import { startTransition, useEffect, useState, useRef } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import { format, parse } from "date-fns";
import { vi } from "date-fns/locale";

registerLocale("vi", vi);
import {
  fetchContracts,
  createContract,
  lookupCustomer,
  fetchRegistrations,
  createRegistration,
  updateRegistrationStatus,
  updateRegistration,
  fetchSchedules,
  createSchedule,
  updateScheduleStatus,
  fetchDeposits,
  createDeposit,
  processDepositAmount,
  payDeposit,
  approveDepositBanking,
  rejectDepositBanking,
  uploadBillFile,
  cancelDeposit,
  createRefundReport,
  fetchRefundReports,
  fetchCheckoutRequests,
  createCheckoutRequest,
  cancelCheckoutRequest,
  recordCheckoutAssets,
  createCheckoutDiscrepancy,
  confirmCheckoutDiscrepancy,
  payCheckoutSettlement,
  closeCheckoutRequest,
  fetchReceipts,
  createInitialReceipt,
  confirmReceipt,
  createMonthlyReceipt,
  deleteReceipt,
  fetchRooms,
  updateRoomMaintenance,
  completeHandover,
  updateHandover,
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  createAdminRoom,
  updateAdminRoom,
  deleteAdminRoom,
  createAdminBed,
  updateAdminBed,
  deleteAdminBed,
  fetchAdminAssets,
  createAdminAsset,
  updateAdminAsset,
  deleteAdminAsset,
  assignAdminAsset,
  unassignAdminAsset,
  updateRoomAssetStatus,
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
  fetchAdminRules,
  createAdminRule,
  updateAdminRule,
  deleteAdminRule,
} from "../api";
import type { Role, UserAccount } from "../types";
import {
  formatCurrency,
  formatDisplayDate,
  formatDisplayDateTime,
} from "../utils";
import { ContractSidebar, ROLE_TABS } from "./ContractSidebar";
import { RoleHeader } from "./RoleHeader";

function toInputDateString(dateVal: any) {
  if (!dateVal) return "";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const date = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${date}`;
  } catch {
    return "";
  }
}

export function RoleDashboard({
  currentUser,
  onLogout,
  role,
}: {
  currentUser: UserAccount;
  onLogout: () => void;
  role: Role;
}) {
  const defaultTab = ROLE_TABS[role]?.[0]?.value || "";
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [formMode, setFormMode] = useState<"create" | "update">("create");
  const [loading, setLoading] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  // Data states
  const [rawRegistrations, setRegistrations] = useState<any[]>([]);
  const [rawSchedules, setSchedules] = useState<any[]>([]);
  const [rawDeposits, setDeposits] = useState<any[]>([]);
  const [rawContracts, setContracts] = useState<any[]>([]);
  const [rawCheckouts, setCheckouts] = useState<any[]>([]);
  const [rawRefundReports, setRefundReports] = useState<any[]>([]);
  const [rawRoomsData, setRoomsData] = useState<{ rooms: any[]; beds: any[] }>({
    rooms: [],
    beds: [],
  });
  const [rawRoomAssets, setRoomAssets] = useState<any[]>([]);

  // Pagination states
  const [contractsPage, setContractsPage] = useState(1);
  const [handoverPage, setHandoverPage] = useState(1);
  const [checkoutPage, setCheckoutPage] = useState(1);
  const [checkoutProtocolPage, setCheckoutProtocolPage] = useState(1);
  const [registrationsPage, setRegistrationsPage] = useState(1);
  const [schedulesPage, setSchedulesPage] = useState(1);
  const itemsPerPage = 20;

  // Admin Data states
  const [rawUsers, setUsers] = useState<any[]>([
    {
      ma_nd: "ND_001",
      ho_ten: "Nhân viên Sale demo",
      email: "sale@homestay.local",
      loai_nd: "sale",
      so_dien_thoai: "",
      cccd: "",
      trang_thai: "Hoạt động",
    },
    {
      ma_nd: "ND_002",
      ho_ten: "Kế toán demo",
      email: "accounting@homestay.local",
      loai_nd: "accounting",
      so_dien_thoai: "",
      cccd: "",
      trang_thai: "Hoạt động",
    },
    {
      ma_nd: "ND_003",
      ho_ten: "Quản lý demo",
      email: "manager@homestay.local",
      loai_nd: "management",
      so_dien_thoai: "",
      cccd: "",
      trang_thai: "Hoạt động",
    },
    {
      ma_nd: "ND_004",
      ho_ten: "Quản trị demo",
      email: "staff@homestay.local",
      loai_nd: "staff",
      so_dien_thoai: "",
      cccd: "",
      trang_thai: "Hoạt động",
    },
  ]);
  const [rawAssets, setAssets] = useState<any[]>([
    {
      ma_tai_san: "TS001",
      ten_tai_san: "Điều hòa Daikin",
      gia_tien_tai_san: 12000000,
      trang_thai: "Tốt",
      phong: "P101",
    },
    {
      ma_tai_san: "TS002",
      ten_tai_san: "Tủ lạnh Panasonic",
      gia_tien_tai_san: 8000000,
      trang_thai: "Tốt",
      phong: "P101",
    },
    {
      ma_tai_san: "TS003",
      ten_tai_san: "Bình nóng lạnh Ariston",
      gia_tien_tai_san: 3500000,
      trang_thai: "Tốt",
      phong: "P102",
    },
    {
      ma_tai_san: "TS004",
      ten_tai_san: "Giường Dorm gỗ",
      gia_tien_tai_san: 2500000,
      trang_thai: "Tốt",
      phong: "P102",
    },
  ]);
  const [rawServices, setServices] = useState<any[]>([
    {
      ma_dv: "DV001",
      ten_dv: "Điện sinh hoạt",
      don_gia: 3500,
      don_vi_tinh: "kWh",
      tinh_trang: "Hoạt động",
    },
    {
      ma_dv: "DV002",
      ten_dv: "Nước sạch",
      don_gia: 20000,
      don_vi_tinh: "m3",
      tinh_trang: "Hoạt động",
    },
    {
      ma_dv: "DV003",
      ten_dv: "Internet Cáp quang",
      don_gia: 100000,
      don_vi_tinh: "Tháng",
      tinh_trang: "Hoạt động",
    },
    {
      ma_dv: "DV004",
      ten_dv: "Gửi xe máy",
      don_gia: 150000,
      don_vi_tinh: "Tháng",
      tinh_trang: "Hoạt động",
    },
    {
      ma_dv: "DV005",
      ten_dv: "Dịch vụ dọn dẹp",
      don_gia: 50000,
      don_vi_tinh: "Lần",
      tinh_trang: "Hoạt động",
    },
  ]);
  const [rawRules, setRules] = useState<any[]>([
    {
      id: "NQ001",
      code: "NQ001",
      name: "Giờ giấc sinh hoạt",
      desc: "Không làm ồn và hạn chế đi lại trong khu vực chung sau 23h00",
      status: "Hoạt động",
      type: "Nội quy",
    },
    {
      id: "NQ002",
      code: "NQ002",
      name: "Giữ gìn vệ sinh chung",
      desc: "Tự dọn dẹp khu vực nấu ăn, rửa bát sau khi sử dụng",
      status: "Hoạt động",
      type: "Nội quy",
    },
    {
      id: "DK001",
      code: "DK001",
      name: "Thời hạn hợp đồng",
      desc: "Hợp đồng tối thiểu 6 tháng",
      status: "Hoạt động",
      type: "Điều kiện thuê",
    },
    {
      id: "DK002",
      code: "DK002",
      name: "Điều kiện độ tuổi",
      desc: "Người thuê từ 18 tuổi đến 35 tuổi",
      status: "Hoạt động",
      type: "Điều kiện thuê",
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterGender, setFilterGender] = useState("");
  const [depositPage, setDepositPage] = useState(1);

  // Modal and Form states
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [scheduleRoomSearch, setScheduleRoomSearch] = useState("");
  const [depositSelectionSearch, setDepositSelectionSearch] = useState("");
  const [contractLookup, setContractLookup] = useState<any>(null);
  const [contractLookupBusy, setContractLookupBusy] = useState<boolean>(false);
  const [contractLookupError, setContractLookupError] = useState<string>("");
  const [contractFormError, setContractFormError] = useState<string>("");
  const [damagesList, setDamagesList] = useState<any[]>([]);
  const [receiptsList, setReceiptsList] = useState<any[]>([]);
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [editStatusValue, setEditStatusValue] = useState("Hoàn tất");
  const skipEditRegResetRef = useRef(false);
  const [isEditingReg, setIsEditingReg] = useState(false);
  const [regSearchQuery, setRegSearchQuery] = useState("");
  const [showRegDropdown, setShowRegDropdown] = useState(false);
  const [editRegData, setEditRegData] = useState<any>({
    soDienThoai: "",
    hinhThucDatPhong: "Đặt giường",
    khuVucMongMuon: "",
    mucGia: "",
    thoiGianThue: "",
    tieuChiKhac: "",
    ngayDuKienVaoO: "",
    email: "",
    ngaySinh: "",
    soLuong: 1,
  });

  useEffect(() => {
    if (skipEditRegResetRef.current) {
      skipEditRegResetRef.current = false;
    } else {
      setIsEditingReg(false);
    }
    setIsEditingStatus(false);
  }, [selectedItem]);

  useEffect(() => {
    if (activeModal === "createContract" && formData.startDate && contractLookup) {
      const approvedDep = (contractLookup.deposits || [])
        .filter((deposit: any) => deposit.trangThai === "Đã đặt cọc")
        .sort((a: any, b: any) => {
          const aDate = new Date(
            a.ngayNhanPhong || a.ngayThanhToan || a.hanThanhToan || 0,
          ).getTime();
          const bDate = new Date(
            b.ngayNhanPhong || b.ngayThanhToan || b.hanThanhToan || 0,
          ).getTime();
          return bDate - aDate;
        })[0] || null;

      if (approvedDep && approvedDep.maPhieuDk) {
        const reg = (contractLookup.registrations || []).find(
          (r: any) => r.maPhieuDk === approvedDep.maPhieuDk
        );
        if (reg) {
          const months = Number(reg.thoiGianThue || reg.thoi_gian_thue || 0);
          if (months > 0) {
            try {
              const start = new Date(formData.startDate);
              if (!isNaN(start.getTime())) {
                const end = new Date(start);
                end.setMonth(end.getMonth() + months);
                const endStr = end.toISOString().slice(0, 10);
                setFormData((prev: any) => {
                  if (prev.endDate === endStr) return prev;
                  return {
                    ...prev,
                    endDate: endStr,
                  };
                });
              }
            } catch (e) {
              console.error(e);
            }
          }
        }
      }
    }
  }, [formData.startDate, activeModal, contractLookup]);

  const currentYear = new Date().getFullYear();
  const contractYearOptions = Array.from(
    { length: 100 },
    (_, index) => 2000 + index,
  );
  const dobYearOptions = Array.from(
    { length: 127 },
    (_, index) => currentYear - 126 + index,
  ).reverse();

  const fetchData = async () => {
    setLoading(true);
    setApiError("");
    try {
      if (role === "Sale") {
        const [r, s, d, c, t, rm] = await Promise.all([
          fetchRegistrations(),
          fetchSchedules(),
          fetchDeposits(),
          fetchContracts(),
          fetchCheckoutRequests(),
          fetchRooms(),
        ]);
        setRegistrations(r);
        setSchedules(s);
        setDeposits(d);
        setContracts(c);
        setCheckouts(t);
        setRoomsData(rm);
      } else if (role === "Kế toán") {
        const [d, c, t, rr] = await Promise.all([
          fetchDeposits(),
          fetchContracts(),
          fetchCheckoutRequests(),
          fetchRefundReports(),
        ]);
        setDeposits(d);
        setContracts(c);
        setCheckouts(t);
        setRefundReports(rr);
      } else if (role === "Quản lý") {
        const [d, c, t, rm, a] = await Promise.all([
          fetchDeposits(),
          fetchContracts(),
          fetchCheckoutRequests(),
          fetchRooms(),
          fetchAdminAssets(),
        ]);
        setDeposits(d);
        setContracts(c);
        setCheckouts(t);
        setRoomsData(rm);
        setAssets(a.assets);
        setRoomAssets(a.roomAssets);
      } else if (role === "Quản trị hệ thống") {
        const [rm, u, a, s, r] = await Promise.all([
          fetchRooms(),
          fetchAdminUsers(),
          fetchAdminAssets(),
          fetchAdminServices(),
          fetchAdminRules(),
        ]);
        setRoomsData(rm);
        setUsers(u);
        setAssets(a.assets);
        setRoomAssets(a.roomAssets);
        setServices(s);
        const combinedRules = [
          ...r.noiQuy.map((x: any) => ({
            id: x.ma_noi_quy,
            code: x.ma_noi_quy,
            name: x.ten_noi_quy,
            desc: x.mo_ta,
            status: x.trang_thai,
            type: "Nội quy",
          })),
          ...r.dieuKien.map((x: any) => ({
            id: x.ma_dkt,
            code: x.ma_dkt,
            name: x.ten_dkt,
            desc: x.mo_ta,
            status: x.trang_thai,
            type: "Điều kiện thuê",
          })),
        ];
        setRules(combinedRules);
      }
    } catch (e: any) {
      setApiError(e.message || "Không thể tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [role]);

  const uniqueBranches = Array.from(
    new Map(
      (rawRoomsData.rooms || [])
        .filter((r: any) => r.ma_cn)
        .map((r: any) => [r.ma_cn, r.ten_cn || r.ma_cn])
    )
  ).map(([ma_cn, ten_cn]) => ({ ma_cn, ten_cn }));

  const filteredRoomsForSchedule = (rawRoomsData.rooms || []).filter(
    (room: any) => {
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
    },
  );

  const filteredBedsForSchedule = (rawRoomsData.beds || []).filter(
    (bed: any) => {
      const room = (rawRoomsData.rooms || []).find(
        (r: any) => r.ma_phong === bed.ma_phong,
      );
      if (!room) return false;
      if (bed.trang_thai !== "Trống") return false;
      if (["Bảo trì", "Đang xử lý", "Đã đặt"].includes(room.trang_thai)) return false;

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
        if (!matchBedKey && !matchBedNo && !matchRoomNo && !matchRoomId) return false;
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
    },
  );

  const scheduledRooms = (selectedItem?.rawRooms || []).map((rr: any) => {
    const fullRoom = (rawRoomsData.rooms || []).find((r: any) => r.ma_phong === rr.ma_phong);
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
        (b: any) => b.ma_phong === rr.ma_phong && String(b.stt_giuong) === stt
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
          (r: any) => r.ma_phong === maPhong,
        );
        return `Giường G${sttGiuong} (${room?.so_phong || maPhong})`;
      } else {
        const room = (rawRoomsData.rooms || []).find(
          (r: any) => r.ma_phong === k,
        );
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
          (r: any) => r.ma_phong === maPhong,
        );
        return `Giường G${sttGiuong} (${room?.so_phong || maPhong})`;
      } else {
        const room = (rawRoomsData.rooms || []).find(
          (r: any) => r.ma_phong === k,
        );
        return `Phòng ${room?.so_phong || k}`;
      }
    });

    setFormData({
      ...formData,
      selectionIds: updated,
      selectionInput: displayList.join(", "),
    });
  };

  const handleAction = async (
    action: () => Promise<any>,
    successMsg: string,
  ) => {
    setActionBusy(true);
    setApiError("");
    setActionMessage("");
    try {
      await action();
      setActionMessage(successMsg);
      setActiveModal(null);
      setSelectedItem(null);
      setFormData({});
      setContractLookup(null);
      setContractLookupBusy(false);
      setContractLookupError("");
      setContractFormError("");
      setDamagesList([]);
      await fetchData();
    } catch (e: any) {
      const errMsg = e.message || "Thao tác thất bại.";
      setApiError(errMsg);
      alert(`Lỗi: ${errMsg}`);
    } finally {
      setActionBusy(false);
    }
  };

  const resetCreateContractForm = () => {
    setFormData({
      tenantCount: 1,
      members: [],
    });
    setContractLookup(null);
    setContractLookupBusy(false);
    setContractLookupError("");
    setContractFormError("");
  };

  const lookupApprovedDeposit = (deposits: any[] = []) => {
    return (
      deposits
        .filter((deposit) => deposit.trangThai === "Đã đặt cọc")
        .sort((a, b) => {
          const aDate = new Date(
            a.ngayNhanPhong || a.ngayThanhToan || a.hanThanhToan || 0,
          ).getTime();
          const bDate = new Date(
            b.ngayNhanPhong || b.ngayThanhToan || b.hanThanhToan || 0,
          ).getTime();
          return bDate - aDate;
        })[0] || null
    );
  };

  const handleLookupContractCustomer = async () => {
    const identity = String(formData.identity || "").trim();
    if (!identity) {
      setContractLookupError("Nhập CCCD, SĐT hoặc Mã phiếu đăng ký trước khi tra cứu.");
      return;
    }
    const cleanIdentity = identity.replace(/\D/g, "");
    if (cleanIdentity.length !== 10 && cleanIdentity.length !== 12) {
      setContractLookupError("Số điện thoại tra cứu phải đúng 10 chữ số hoặc CCCD phải đúng 12 chữ số.");
      return;
    }

    setContractLookupBusy(true);
    setContractLookupError("");
    try {
      const result = await lookupCustomer(identity);
      setContractLookup(result);
      const approvedDep = lookupApprovedDeposit(result.deposits || []);
      if (approvedDep && approvedDep.tienThue) {
        setFormData((prev: any) => ({
          ...prev,
          rent: Number(approvedDep.tienThue),
        }));
      }
    } catch (e: any) {
      setContractLookup(null);
      setContractLookupError(e.message || "Tra cứu khách hàng thất bại.");
    } finally {
      setContractLookupBusy(false);
    }
  };

  const currentContractLookupDeposit = contractLookup
    ? lookupApprovedDeposit(contractLookup.deposits || [])
    : null;

  const activeContract = contractLookup?.contracts?.find((c: any) =>
    ["Chờ thanh toán kỳ đầu", "Chờ bàn giao", "Đang hoạt động"].includes(c.trangThai)
  );

  const getTodayStart = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  };

  const getMinEndDate = () => {
    if (!formData.startDate) {
      return getTodayStart();
    }
    const [y, m, d] = formData.startDate.split("-").map(Number);
    return new Date(y, m - 1, d + 1);
  };

  const renderPagination = (
    currentPage: number,
    totalPages: number,
    totalItems: number,
    itemName: string,
    onPageChange: (page: number) => void
  ) => {
    if (totalPages <= 1) return null;
    return (
      <div className="flex items-center justify-center border-t border-neutral-200 bg-white px-4 py-3 mt-4">
        <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
          <button
            onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1}
            className="relative inline-flex items-center rounded-l-md px-2.5 py-2 text-neutral-400 ring-1 ring-inset ring-neutral-300 hover:bg-neutral-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
          >
            &larr;
          </button>
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => onPageChange(idx + 1)}
              className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold focus:z-20 ${currentPage === idx + 1
                ? "z-10 bg-neutral-900 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-600"
                : "text-neutral-900 ring-1 ring-inset ring-neutral-300 hover:bg-neutral-50 focus:outline-offset-0"
                }`}
            >
              {idx + 1}
            </button>
          ))}
          <button
            onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="relative inline-flex items-center rounded-r-md px-2.5 py-2 text-neutral-400 ring-1 ring-inset ring-neutral-300 hover:bg-neutral-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
          >
            &rarr;
          </button>
        </nav>
      </div>
    );
  };

  const tenantMembers = Array.isArray(formData.members) ? formData.members : [];
  const selectedContractMembers = (contract: any) => {
    const members = Array.isArray(contract?.members)
      ? contract.members
      : Array.isArray(contract?.danhSachNguoiThue)
        ? contract.danhSachNguoiThue
        : [];

    return members;
  };
  const selectedContractMemberCount = (contract: any) => {
    const members = selectedContractMembers(contract);
    const explicitCount = Number(contract?.soLuongNguoi);
    return Number.isFinite(explicitCount) && explicitCount > 0
      ? explicitCount
      : Math.max(members.length + 1, 1);
  };

  const parseDateValue = (value: string) => {
    const normalized = String(value || "").trim();
    if (!normalized) return null;

    const formats = ["yyyy-MM-dd", "dd/MM/yyyy", "dd-MM-yyyy"];
    for (const dateFormat of formats) {
      const parsedDate = parse(normalized, dateFormat, new Date());
      if (!Number.isNaN(parsedDate.getTime())) {
        return parsedDate;
      }
    }

    const fallback = new Date(normalized);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  };

  const formatDateValue = (value: Date | null) => {
    if (!value) return "";
    return format(value, "yyyy-MM-dd");
  };

  const DateCalendarField = ({
    label,
    value,
    onChange,
    isDOB = false,
    inputClassName,
    minDate,
    readOnly = false,
  }: {
    label: string;
    value: string;
    onChange: (nextValue: string) => void;
    isDOB?: boolean;
    inputClassName?: string;
    minDate?: Date;
    readOnly?: boolean;
  }) => {
    const selectedDate = parseDateValue(value);
    const years = isDOB ? dobYearOptions : contractYearOptions;
    const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);

    return (
      <div>
        <label className="block text-xs font-bold uppercase mb-1">
          {label}
        </label>
        <DatePicker
          locale="vi"
          calendarStartDay={1}
          formatWeekDay={(nameOfDay) => {
            const clean = nameOfDay.toLowerCase().trim();
            if (clean.includes("chủ nhật") || clean.includes("sunday"))
              return "CN";
            if (clean.includes("hai") || clean.includes("monday")) return "T2";
            if (clean.includes("ba") || clean.includes("tuesday")) return "T3";
            if (clean.includes("tư") || clean.includes("wednesday"))
              return "T4";
            if (clean.includes("năm") || clean.includes("thursday"))
              return "T5";
            if (clean.includes("sáu") || clean.includes("friday")) return "T6";
            if (clean.includes("bảy") || clean.includes("saturday"))
              return "T7";
            return nameOfDay;
          }}
          selected={selectedDate}
          onChange={(date: Date | null) => onChange(formatDateValue(date))}
          readOnly={readOnly}
          disabled={readOnly}
          className={
            (inputClassName ||
            "h-14 w-full rounded-lg border border-neutral-400 bg-white px-4 text-base font-medium text-neutral-900 shadow-sm") +
            (readOnly ? " bg-neutral-100 cursor-not-allowed text-neutral-500" : "")
          }
          dateFormat="dd/MM/yyyy"
          placeholderText="Chọn ngày"
          maxDate={new Date(2099, 11, 31)}
          minDate={minDate || (isDOB ? new Date(1900, 0, 1) : new Date(2000, 0, 1))}
          popperClassName="contract-datepicker-popper"
          calendarClassName="contract-datepicker-calendar"
          renderCustomHeader={({
            date,
            decreaseMonth,
            increaseMonth,
            changeYear,
            changeMonth,
          }) => (
            <div className="contract-datepicker-header">
              <div className="relative">
                <button
                  type="button"
                  className="contract-datepicker-title hover:text-neutral-600 transition-colors flex items-center gap-1 select-none"
                  onClick={() => setIsYearDropdownOpen(!isYearDropdownOpen)}
                >
                  <span>
                    thg {date.getMonth() + 1} {date.getFullYear()}
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={3}
                    stroke="currentColor"
                    className={`w-3 h-3 transition-transform duration-200 ${isYearDropdownOpen ? "rotate-180" : ""}`}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                    />
                  </svg>
                </button>

                {isYearDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-24 max-h-40 overflow-y-auto bg-white border border-neutral-200 rounded-lg shadow-lg z-[100] py-1">
                    {years.map((year) => (
                      <button
                        key={year}
                        type="button"
                        className={`w-full text-left px-3 py-1.5 text-xs hover:bg-neutral-100 transition-colors ${year === date.getFullYear()
                          ? "font-bold text-blue-600 bg-blue-50"
                          : "text-neutral-700"
                          }`}
                        onClick={() => {
                          changeYear(year);
                          setIsYearDropdownOpen(false);
                        }}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  className="contract-datepicker-nav"
                  onClick={decreaseMonth}
                  aria-label="Tháng trước"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={3}
                    stroke="currentColor"
                    className="w-3 h-3"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 19.5L8.25 12l7.5-7.5"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="w-5 h-5 rounded-full flex items-center justify-center text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
                  onClick={() => {
                    const today = new Date();
                    changeMonth(today.getMonth());
                    changeYear(today.getFullYear());
                  }}
                  aria-label="Tháng hiện tại"
                >
                  <span className="text-[10px] leading-none">●</span>
                </button>
                <button
                  type="button"
                  className="contract-datepicker-nav"
                  onClick={increaseMonth}
                  aria-label="Tháng sau"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={3}
                    stroke="currentColor"
                    className="w-3.5 h-3.5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}
        />
      </div>
    );
  };

  const updateTenantMember = (index: number, key: string, value: string) => {
    const nextMembers = [...tenantMembers];
    nextMembers[index] = {
      ...(nextMembers[index] || {}),
      [key]: value,
    };
    setFormData({ ...formData, members: nextMembers });
  };

  const addTenantMember = () => {
    const nextMembers = [
      ...tenantMembers,
      { fullName: "", cccd: "", phone: "", email: "", gender: "", dob: "" },
    ];
    setFormData({
      ...formData,
      tenantCount: nextMembers.length + 1,
      members: nextMembers,
    });
  };

  const removeTenantMember = (index: number) => {
    const nextMembers = tenantMembers.filter(
      (_: any, i: number) => i !== index,
    );
    setFormData({
      ...formData,
      tenantCount: nextMembers.length + 1,
      members: nextMembers,
    });
  };

  useEffect(() => {
    setSearchTerm("");
    setFilterStatus("");
    setFilterType("");
    setFilterGender("");
    setDepositPage(1);
    setSchedulesPage(1);
  }, [activeTab]);

  useEffect(() => {
    setDepositPage(1);
    setSchedulesPage(1);
  }, [searchTerm, filterStatus, filterType, filterGender]);

  const showStatusFilter = () => {
    return ["pdk", "lxp", "duyet_coc", "banking", "hd", "hd_pt", "bbg", "ptp", "doi_soat", "tp", "phong", "admin_users", "admin_rooms", "admin_beds", "admin_assets", "admin_services", "admin_rules", "admin_rental_conditions"].includes(activeTab);
  };

  const getStatusOptions = (): { label: string; value: string }[] => {
    switch (activeTab) {
      case "pdk":
        return [
          { label: "Chờ xử lý", value: "Chờ xử lý" },
          { label: "Đang đặt cọc", value: "Đang đặt cọc" },
          { label: "Hoàn tất", value: "Hoàn tất" },
          { label: "Hủy", value: "Hủy" },
        ];
      case "lxp":
        return [
          { label: "Chờ xem", value: "Chờ xem" },
          { label: "Đã xem", value: "Đã xem" },
          { label: "Thành công", value: "Thành công" },
          { label: "Không được xem", value: "Không được xem" },
          { label: "Hủy", value: "Hủy" },
        ];
      case "pdc":
      case "duyet_coc":
      case "banking":
        return [
          { label: "Chờ xử lý", value: "Chờ xử lý" },
          { label: "Đã đặt cọc", value: "Đã đặt cọc" },
          { label: "Chờ duyệt", value: "Chờ duyệt" },
          { label: "Hủy đặt cọc", value: "Hủy đặt cọc" },
          { label: "Hoàn cọc", value: "Hoàn cọc" },
        ];
      case "hd":
      case "bbg":
        return [
          { label: "Chờ thanh toán kỳ đầu", value: "Chờ thanh toán kỳ đầu" },
          { label: "Chờ bàn giao", value: "Chờ bàn giao" },
          { label: "Đang hoạt động", value: "Đang hoạt động" },
          { label: "Đã thanh lý", value: "Đã thanh lý" },
        ];
      case "hd_pt":
        return [
          { label: "Chờ thanh toán kỳ đầu", value: "Chờ thanh toán kỳ đầu" },
          { label: "Đang hoạt động", value: "Đang hoạt động" },
        ];
      case "ptp":
      case "doi_soat":
      case "tp":
        return [
          { label: "Chờ ghi nhận tình trạng tài sản", value: "Chờ ghi nhận tình trạng tài sản" },
          { label: "Đã ghi nhận tình trạng tài sản", value: "Đã ghi nhận tình trạng tài sản" },
          { label: "Chờ xác nhận bảng đối soát", value: "Chờ xác nhận bảng đối soát" },
          { label: "Khách hàng xác nhận", value: "Khách hàng xác nhận" },
          { label: "Đã thanh toán", value: "Đã thanh toán" },
          { label: "Đã hủy", value: "Hủy" }
        ];
      case "phong":
      case "admin_rooms":
      case "admin_beds":
        return [
          { label: "Trống", value: "Trống" },
          { label: "Đã đặt", value: "Đã đặt" },
          { label: "Có người ở", value: "Có người ở" },
          { label: "Bảo trì", value: "Bảo trì" },
        ];
      case "admin_users":
        return [
          { label: "Hoạt động", value: "Hoạt động" },
          { label: "Khóa", value: "Khóa" },
        ];
      case "admin_assets":
        return [
          { label: "Tốt", value: "Tốt" },
          { label: "Hỏng", value: "Hỏng" },
          { label: "Đang bảo trì", value: "Đang bảo trì" },
        ];
      case "admin_services":
        return [
          { label: "Hoạt động", value: "Hoạt động" },
          { label: "Ngừng hoạt động", value: "Ngừng hoạt động" },
        ];
      case "admin_rules":
      case "admin_rental_conditions":
        return [
          { label: "Hoạt động", value: "Hoạt động" },
          { label: "Vô hiệu", value: "Vô hiệu" },
        ];
      default:
        return [];
    }
  };

  const term = searchTerm.trim().toLowerCase();

  const registrations = rawRegistrations.filter((item) => {
    if (
      term &&
      !(
        String(item.ma_phieu_dk ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.maPhieuDK ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.hoTen ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.khachHang ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ho_ten ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.soDienThoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.phone ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.so_dien_thoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.cccd ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.khu_vuc_mong_muon ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.khuVucMongMuon ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    const statusVal = item.trang_thai ?? item.trangThai ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;

    const typeVal = item.hinh_thuc_dat_phong ?? item.hinhThucDatPhong ?? "";
    if (filterType && typeVal !== filterType) return false;

    const genderVal = item.gioi_tinh ?? item.gioiTinh ?? "";
    if (filterGender && genderVal !== filterGender) return false;
    return true;
  }).sort((a, b) => String(b.ma_phieu_dk || b.maPhieuDK || "").localeCompare(String(a.ma_phieu_dk || a.maPhieuDK || "")));

  const schedules = rawSchedules.filter((item) => {
    if (
      term &&
      !(
        String(item.ma_lich ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.maLich ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.khachHang ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.hoTen ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ho_ten ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.phone ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.soDienThoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.so_dien_thoai ?? "")
          .toLowerCase()
          .includes(term) ||
        (Array.isArray(item.rooms)
          ? item.rooms.join(", ")
          : String(item.rooms ?? "")
        )
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    const statusVal = item.trang_thai ?? item.trangThai ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const deposits = rawDeposits.filter((item) => {
    if (
      term &&
      !(
        String(item.ma_phieu_dc ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.maPhieuDC ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.khachHang ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.hoTen ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ho_ten ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.cccd ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.phone ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.soDienThoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.so_dien_thoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.rooms ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.beds ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    const statusVal = item.trang_thai ?? item.trangThai ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const contracts = rawContracts.filter((item) => {
    if (
      term &&
      !(
        String(item.maHopDong ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ma_hop_dong ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.khachHang ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.hoTen ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ho_ten ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.cccd ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.phone ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.soDienThoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.so_dien_thoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.phongGiuong ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.phong_giuong ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    const statusVal = item.trangThai ?? item.trang_thai ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    if (
      activeTab === "hd_pt" &&
      !["Chờ thanh toán kỳ đầu", "Đang hoạt động"].includes(statusVal)
    )
      return false;
    return true;
  }).sort((a, b) => String(b.maHopDong || b.ma_hop_dong || "").localeCompare(String(a.maHopDong || a.ma_hop_dong || "")));

  const checkouts = rawCheckouts.filter((item) => {
    if (
      term &&
      !(
        String(item.maPhieuTP ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ma_phieu_tp ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.maHopDong ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ma_hop_dong ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.khachHang ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.hoTen ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ho_ten ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.phone ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.soDienThoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.so_dien_thoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.phongGiuong ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.phong_giuong ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    const statusVal = item.trang_thai ?? item.trangThai ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const refundReports = rawRefundReports.filter((item) => {
    if (
      term &&
      !(
        String(item.maPhieuHuy ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ma_phieu_huy ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.maPhieuDC ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ma_phieu_dc ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.khachHang ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.hoTenKhachHang ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.hoTen ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ho_ten ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.lyDoHuy ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ly_do_huy ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.owner ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.hoTenKeToan ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ma_nv_ke_toan ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    return true;
  });

  const users = rawUsers.filter((item) => {
    if (
      term &&
      !(
        String(item.ma_nd ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ho_ten ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.email ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.so_dien_thoai ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.loai_nd ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    if (filterStatus && item.trang_thai !== filterStatus) return false;
    return true;
  });

  const assets = rawAssets.filter((item) => {
    if (
      term &&
      !(
        String(item.ma_tai_san ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ten_tai_san ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.gia_tien_tai_san ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    return true;
  });

  const roomAssets = rawRoomAssets.filter((item) => {
    if (
      term &&
      !(
        String(item.ma_tai_san ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ten_tai_san ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ma_phong ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.trang_thai ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    if (filterStatus && item.trang_thai !== filterStatus) return false;
    return true;
  });

  const services = rawServices.filter((item) => {
    if (
      term &&
      !(
        String(item.ma_dv ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.ten_dv ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.don_vi_tinh ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.tinh_trang ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    const statusVal = item.tinh_trang ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const rules = rawRules.filter((item) => {
    if (
      term &&
      !(
        String(item.code ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.name ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.desc ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.type ?? "")
          .toLowerCase()
          .includes(term) ||
        String(item.status ?? "")
          .toLowerCase()
          .includes(term)
      )
    )
      return false;
    const statusVal = item.status ?? "";
    if (filterStatus && statusVal !== filterStatus) return false;
    return true;
  });

  const roomsData = {
    rooms: (rawRoomsData.rooms || []).filter((item) => {
      if (
        term &&
        !(
          String(item.ma_phong ?? "")
            .toLowerCase()
            .includes(term) ||
          String(item.so_phong ?? "")
            .toLowerCase()
            .includes(term) ||
          String(item.gioi_tinh_cho_phep ?? "")
            .toLowerCase()
            .includes(term) ||
          String(item.trang_thai ?? "")
            .toLowerCase()
            .includes(term)
        )
      )
        return false;
      if (filterStatus && item.trang_thai !== filterStatus) return false;
      if (filterGender && item.gioi_tinh_cho_phep !== filterGender)
        return false;
      return true;
    }),
    beds: (rawRoomsData.beds || []).filter((item) => {
      if (
        term &&
        !(
          String(item.ma_phong ?? "")
            .toLowerCase()
            .includes(term) ||
          `giường ${item.stt_giuong}`.toLowerCase().includes(term) ||
          String(item.trang_thai ?? "")
            .toLowerCase()
            .includes(term)
        )
      )
        return false;
      if (filterStatus && item.trang_thai !== filterStatus) return false;
      return true;
    }),
  };

  return (
    <main className="min-h-screen bg-[#f5f7f4] text-[#172018]">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <ContractSidebar
          currentUser={currentUser}
          onLogout={onLogout}
          role={role}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
        />

        <section className="px-5 py-5 md:px-8 space-y-6 min-w-0">
          <RoleHeader
            currentUser={currentUser}
            onLogout={onLogout}
            role={role}
            activeTab={activeTab}
          />


          {apiError ? (
            <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 rounded-md">
              Lỗi: {apiError}
            </div>
          ) : null}

          {actionMessage && !["pdk", "lxp"].includes(activeTab) ? (
            <div className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 rounded-md">
              Thành công: {actionMessage}
            </div>
          ) : null}

          {/* MAIN DYNAMIC CONTENT */}
          <div className="bg-white border border-[#d8ded4] rounded-md p-6 shadow-sm">
            {/* Thanh tìm kiếm & bộ lọc nhiều yếu tố */}
            {activeTab !== "pdc" && (
              <div className="mb-6 flex flex-wrap gap-3 items-center">
                {/* General Text Search */}
                <div className="relative w-full md:max-w-xs">
                  <input
                    type="text"
                    placeholder="Tìm theo mã, tên, SĐT, CCCD..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full border border-[#d8ded4] bg-[#fbfcf8] rounded-md px-4 py-2 text-sm text-gray-900 focus:border-[#172018] focus:outline-none transition"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="absolute right-3 top-2.5 text-neutral-400 hover:text-neutral-600 text-xs font-semibold cursor-pointer"
                    >
                      Xoá
                    </button>
                  )}
                </div>

                {/* Dynamic Status Filter Dropdown */}
                {showStatusFilter() && (
                  <div className="w-full md:w-auto">
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="border border-[#d8ded4] bg-[#fbfcf8] rounded-md px-3 py-2 text-sm text-gray-900 focus:border-[#172018] focus:outline-none outline-none transition cursor-pointer"
                    >
                      <option value="">-- Tất cả trạng thái --</option>
                      {getStatusOptions().map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Dynamic Type Filter Dropdown (pdk only) */}
                {activeTab === "pdk" && (
                  <div className="w-full md:w-auto">
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="border border-[#d8ded4] bg-[#fbfcf8] rounded-md px-3 py-2 text-sm text-gray-900 focus:border-[#172018] focus:outline-none outline-none transition cursor-pointer"
                    >
                      <option value="">-- Tất cả hình thức --</option>
                      <option value="Đặt giường">Đặt giường</option>
                      <option value="Đặt phòng">Đặt phòng</option>
                    </select>
                  </div>
                )}

                {/* Dynamic Gender Filter Dropdown (pdk & phong only) */}
                {(activeTab === "pdk" || activeTab === "phong") && (
                  <div className="w-full md:w-auto">
                    <select
                      value={filterGender}
                      onChange={(e) => setFilterGender(e.target.value)}
                      className="border border-[#d8ded4] bg-[#fbfcf8] rounded-md px-3 py-2 text-sm text-gray-900 focus:border-[#172018] focus:outline-none outline-none transition cursor-pointer"
                    >
                      <option value="">-- Tất cả giới tính --</option>
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* SALE TABS */}
            {(role === "Sale" || role === "Quản trị hệ thống") && (
              <>
                {/* 1. Phiếu đăng ký */}
                {activeTab === "pdk" && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold">
                        Danh sách phiếu đăng ký
                      </h3>
                      <button
                        className="bg-[#172018] text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800 transition"
                        onClick={() => {
                          setFormData({
                            gioiTinh: "Nam",
                            hinhThucDatPhong: "Đặt giường",
                            soLuong: 1,
                            thoiGianThue: 6,
                          });
                          setActiveModal("createRegistration");
                        }}
                      >
                        Lập phiếu đăng ký mới
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã phiếu</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">SĐT</th>
                            <th className="p-3">CCCD</th>
                            <th className="p-3">Hình thức</th>
                            <th className="p-3">Khu vực mong muốn</th>
                            <th className="p-3">Mức giá</th>
                            <th className="p-3">Thời gian</th>
                            <th className="p-3">Trạng thái</th>
                            <th className="p-3 text-right">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {registrations.length === 0 ? (
                            <tr>
                              <td
                                colSpan={10}
                                className="p-3 text-center text-neutral-400"
                              >
                                Không có dữ liệu
                              </td>
                            </tr>
                          ) : (
                            registrations
                              .slice(
                                (registrationsPage - 1) * itemsPerPage,
                                registrationsPage * itemsPerPage
                              )
                              .map((p) => (
                                <tr
                                  key={p.ma_phieu_dk}
                                  className="cursor-pointer hover:bg-neutral-50"
                                  onClick={() => {
                                    setSelectedItem(p);
                                    setActiveModal("viewDetails");
                                  }}
                                >
                                  <td className="p-3 font-semibold">
                                    {p.ma_phieu_dk}
                                  </td>
                                  <td className="p-3">{p.hoTen}</td>
                                  <td className="p-3">{p.soDienThoai}</td>
                                  <td className="p-3">{p.cccd}</td>
                                  <td className="p-3">{p.hinh_thuc_dat_phong}</td>
                                  <td className="p-3">
                                    {p.khu_vuc_mong_muon || "Chưa chọn"}
                                  </td>
                                  <td className="p-3">
                                    {formatCurrency(p.muc_gia)}
                                  </td>
                                  <td className="p-3">
                                    {p.thoi_gian_thue} tháng
                                  </td>
                                  <td className="p-3">
                                    <span
                                      className={`px-2.5 py-1 text-xs font-semibold rounded-full ${p.trang_thai === "Chờ xử lý"
                                        ? "bg-amber-100 text-amber-800"
                                        : p.trang_thai === "Đang đặt cọc"
                                          ? "bg-blue-100 text-blue-800"
                                          : p.trang_thai === "Hoàn tất" ||
                                            p.trang_thai === "Thành công"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-red-100 text-red-800"
                                        }`}
                                    >
                                      {p.trang_thai}
                                    </span>
                                  </td>
                                  <td
                                    className="p-3 text-right"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {(p.trang_thai === "Chờ xử lý" || p.trangThai === "Chờ xử lý") && (
                                      <button
                                        className="border border-neutral-300 px-3 py-1.5 text-xs font-semibold hover:bg-[#172018] hover:text-white rounded transition"
                                        onClick={() => {
                                          skipEditRegResetRef.current = true;
                                          setSelectedItem(p);
                                          setEditRegData({
                                             soDienThoai: p.soDienThoai || "",
                                             hinhThucDatPhong: p.hinh_thuc_dat_phong || "Đặt giường",
                                             khuVucMongMuon: p.khu_vuc_mong_muon || "",
                                             mucGia: p.muc_gia || 0,
                                             thoiGianThue: p.thoi_gian_thue || 6,
                                             tieuChiKhac: p.tieu_chi_khac || "",
                                             ngayDuKienVaoO: toInputDateString(p.ngay_du_kien_vao_o),
                                             trangThai: p.trang_thai || "Chờ xử lý",
                                             email: p.email || "",
                                             ngaySinh: toInputDateString(p.ngay_sinh),
                                             soLuong: p.so_luong || 1,
                                           });
                                          setIsEditingReg(true);
                                          setActiveModal("viewDetails");
                                        }}
                                      >
                                        Cập nhật
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(
                      registrationsPage,
                      Math.ceil(registrations.length / itemsPerPage),
                      registrations.length,
                      "phiếu",
                      setRegistrationsPage
                    )}
                  </div>
                )}

                {/* 2. Lịch xem phòng */}
                {activeTab === "lxp" && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold">
                        Danh sách lịch hẹn xem phòng
                      </h3>
                      <button
                        className="bg-[#172018] text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800 transition"
                        onClick={() => {
                          setFormData({
                            selectedItems: [],
                            roomIds: [],
                            roomsInput: "",
                            filterType: "Đặt giường",
                            filterGender: "Tất cả",
                            filterBranch: "Tất cả",
                          });
                          setRegSearchQuery("");
                          setShowRegDropdown(false);
                          setActiveModal("createSchedule");
                        }}
                      >
                        Lập lịch xem phòng
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã lịch</th>
                            <th className="p-3">Ngày hẹn</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">SĐT</th>
                            <th className="p-3">Phòng xem</th>
                            <th className="p-3">Trạng thái</th>
                            <th className="p-3 text-right">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {schedules.length === 0 ? (
                            <tr>
                              <td
                                colSpan={7}
                                className="p-3 text-center text-neutral-400"
                              >
                                Không có dữ liệu
                              </td>
                            </tr>
                          ) : (
                            schedules
                              .slice(
                                (schedulesPage - 1) * itemsPerPage,
                                schedulesPage * itemsPerPage
                              )
                              .map((s) => (
                              <tr
                                key={s.ma_lich}
                                className="cursor-pointer hover:bg-neutral-50"
                                onClick={() => {
                                  setSelectedItem(s);
                                  setActiveModal("viewDetails");
                                }}
                              >
                                <td className="p-3 font-semibold">
                                  {s.ma_lich}
                                </td>
                                <td className="p-3">
                                  {new Date(s.ngay_hen).toLocaleString("vi-VN")}
                                </td>
                                <td className="p-3">{s.hoTen}</td>
                                <td className="p-3">{s.soDienThoai}</td>
                                <td className="p-3">{s.rooms.join(", ")}</td>
                                <td className="p-3">
                                  <span
                                    className={`px-2.5 py-1 text-xs font-semibold rounded-full ${s.trang_thai === "Chờ xem"
                                      ? "bg-amber-100 text-amber-800"
                                      : s.trang_thai === "Thành công"
                                        ? "bg-green-100 text-green-800"
                                        : s.trang_thai === "Đã xem"
                                          ? "bg-blue-100 text-blue-800"
                                          : s.trang_thai === "Không được xem"
                                            ? "bg-gray-100 text-gray-800"
                                            : "bg-red-100 text-red-800"
                                      }`}
                                  >
                                    {s.trang_thai}
                                  </span>
                                </td>
                                <td
                                  className="p-3 text-right"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {s.trang_thai === "Chờ xem" && (
                                    <button
                                      className="border border-neutral-300 px-3 py-1.5 text-xs font-semibold hover:bg-neutral-50 rounded"
                                      onClick={() => {
                                        setSelectedItem(s);
                                        setFormData({
                                          status: "Thành công",
                                          type: "Đặt giường",
                                          selectionIds: [],
                                        });
                                        setActiveModal("updateScheduleStatus");
                                      }}
                                    >
                                      Cập nhật
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(
                      schedulesPage,
                      Math.ceil(schedules.length / itemsPerPage),
                      schedules.length,
                      "lịch hẹn",
                      setSchedulesPage
                    )}
                  </div>
                )}

                {/* 3. Phiếu đặt cọc */}
                {activeTab === "pdc" && (
                  <div className="space-y-4">
                    {/* Title */}
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-bold text-gray-900">Quản lý Phiếu đặt cọc</h3>
                    </div>

                    {/* Bộ lọc box (x=270, y=140, w=590, h=70) */}
                    <div className="border border-neutral-300 bg-white p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-3 flex-1">
                        <span className="text-sm font-semibold text-neutral-700">Bộ lọc:</span>
                        <input
                          type="text"
                          placeholder="Từ khóa (Mã/CCCD)..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="border border-neutral-300 bg-[#F9FAFB] text-sm text-gray-700 px-3 py-2 w-64 focus:outline-none focus:border-neutral-500"
                        />
                        <select
                          value={filterStatus}
                          onChange={(e) => setFilterStatus(e.target.value)}
                          className="border border-neutral-300 bg-[#F9FAFB] text-sm text-gray-700 px-3 py-2 focus:outline-none cursor-pointer"
                        >
                          <option value="">Tất cả trạng thái</option>
                          <option value="Chờ xử lý">Chờ xử lý</option>
                          <option value="Chờ thanh toán">Chờ thanh toán</option>
                          <option value="Chờ duyệt">Chờ duyệt</option>
                          <option value="Đã đặt cọc">Đã đặt cọc</option>
                          <option value="Hủy đặt cọc">Hủy đặt cọc</option>
                          <option value="Hoàn cọc">Hoàn cọc</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            void fetchData();
                          }}
                          className="bg-[#DAE8FC] text-black border border-black font-bold px-5 py-2 text-sm hover:bg-blue-100 transition"
                        >
                          Lọc
                        </button>
                      </div>
                      <div>
                        <button
                          onClick={() => {
                            const now = new Date();
                            const deadline = new Date(now.getTime() + 24 * 60 * 60 * 1000);
                            const hh = String(deadline.getHours()).padStart(2, '0');
                            const min = String(deadline.getMinutes()).padStart(2, '0');
                            const ss = String(deadline.getSeconds()).padStart(2, '0');
                            const dd = String(deadline.getDate()).padStart(2, '0');
                            const mm = String(deadline.getMonth() + 1).padStart(2, '0');
                            const yyyy = deadline.getFullYear();
                            const displayStr = `${hh}:${min}:${ss} ${dd}/${mm}/${yyyy}`;

                            const nextDay = new Date();
                            nextDay.setDate(nextDay.getDate() + 2); // set default to +2 days to satisfy constraints
                            setFormData({
                              type: "Đặt giường",
                              selectionIds: [],
                              ngayNhanPhong: nextDay.toISOString().slice(0, 10),
                              hanThanhToan: deadline.toISOString().slice(0, 10),
                              hanThanhToanDisplay: displayStr,
                              schedules: []
                            });
                            setActiveModal("createDeposit");
                          }}
                          className="bg-[#10B981] text-white font-bold px-5 py-2 text-sm hover:bg-[#059669] transition"
                        >
                          + Thêm Mới
                        </button>
                      </div>
                    </div>

                    {/* Master-Detail Side-by-Side Layout */}
                    {(() => {
                      const itemsPerPage = 5;
                      const totalPages = Math.ceil(deposits.length / itemsPerPage) || 1;
                      const paginatedDeposits = deposits.slice((depositPage - 1) * itemsPerPage, depositPage * itemsPerPage);
                      const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

                      return (
                        <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
                          {/* Left Pane - List of Deposits */}
                          <div className="flex-1 w-full border border-black bg-white rounded-sm">
                            <div className="bg-[#F9FAFB] border-b border-black px-4 py-3">
                              <h4 className="text-sm font-bold text-gray-900">Danh sách dữ liệu</h4>
                            </div>
                            <div className="divide-y divide-neutral-200">
                              {paginatedDeposits.length === 0 ? (
                                <div className="p-4 text-center text-neutral-400 text-sm">Không có dữ liệu</div>
                              ) : (
                                paginatedDeposits.map((d, index) => {
                                  const isSelected = selectedItem?.ma_phieu_dc === d.ma_phieu_dc;
                                  return (
                                    <div
                                      key={d.ma_phieu_dc}
                                      className={`p-4 transition flex justify-between items-center cursor-pointer ${isSelected ? "bg-blue-50/50" : index % 2 === 0 ? "bg-[#F3F4F6]" : "bg-white"
                                        } hover:bg-neutral-50`}
                                      onClick={() => {
                                        setSelectedItem(d);
                                      }}
                                    >
                                      <div className="text-xs text-neutral-800 space-y-1">
                                        <div>
                                          <span className="font-bold text-sm">Mã Cọc: {d.ma_phieu_dc}</span>
                                          <span className="ml-2 font-medium">- KH: {d.hoTen || "Không rõ"}</span>
                                        </div>
                                        <div>
                                          Số tiền: <span className="font-semibold">{formatCurrency(d.so_tien_coc)}</span>
                                          <span className="mx-2">|</span>
                                          Hạn TT: <span className="font-semibold">{formatDisplayDate(d.han_thanh_toan)}</span>
                                          <span className="mx-2">|</span>
                                          Trạng thái: <span className="font-bold">{d.trang_thai}</span>
                                        </div>
                                        {d.ly_do_tu_choi && (
                                          <div className="text-red-600 font-bold mt-1 bg-red-50 px-2 py-1 border border-red-200 rounded">
                                            ⚠️ Từ chối cọc: {d.ly_do_tu_choi}
                                          </div>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                        <button
                                          type="button"
                                          onClick={() => setSelectedItem(d)}
                                          className="bg-white border border-black text-black font-semibold px-3 py-1 text-xs hover:bg-neutral-100 transition rounded-sm"
                                        >
                                          Chi tiết
                                        </button>
                                        {d.trang_thai === "Chờ thanh toán" && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setSelectedItem(d);
                                              setFormData({ method: "Tiền mặt" });
                                              setActiveModal("payDeposit");
                                            }}
                                            className="bg-[#10B981] border border-black text-white font-semibold px-3 py-1 text-xs hover:bg-[#059669] transition rounded-sm"
                                          >
                                            Đóng Cọc
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>

                            {/* Pagination Row */}
                            <div className="border-t border-neutral-200 px-4 py-3 flex justify-center items-center gap-1 bg-white text-xs select-none">
                              <button
                                type="button"
                                disabled={depositPage === 1}
                                onClick={() => setDepositPage(prev => Math.max(prev - 1, 1))}
                                className={`border px-3 py-1.5 rounded-sm transition ${depositPage === 1
                                  ? "border-neutral-200 bg-neutral-50 text-neutral-300 cursor-not-allowed"
                                  : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                                  }`}
                              >
                                Trước
                              </button>

                              {pageNumbers.map(page => (
                                <button
                                  key={page}
                                  type="button"
                                  onClick={() => setDepositPage(page)}
                                  className={`border px-3 py-1.5 rounded-sm font-semibold transition cursor-pointer ${depositPage === page
                                    ? "border-black bg-[#DAE8FC] text-black font-bold"
                                    : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50"
                                    }`}
                                >
                                  {page}
                                </button>
                              ))}

                              <button
                                type="button"
                                disabled={depositPage === totalPages}
                                onClick={() => setDepositPage(prev => Math.min(prev + 1, totalPages))}
                                className={`border px-3 py-1.5 rounded-sm transition ${depositPage === totalPages
                                  ? "border-neutral-200 bg-neutral-50 text-neutral-300 cursor-not-allowed"
                                  : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                                  }`}
                              >
                                Sau
                              </button>
                            </div>
                          </div>

                          {/* Right Pane - Deposit Profile Detail */}
                          {selectedItem && (
                            <div className="w-full lg:w-[320px] border border-black bg-white rounded-sm flex flex-col justify-between self-stretch lg:self-auto min-h-[420px]">
                              <div>
                                <div className="bg-[#F9FAFB] border-b border-black px-4 py-3 flex justify-between items-center">
                                  <h4 className="text-sm font-bold text-gray-900">Hồ sơ Đặt Cọc {selectedItem.ma_phieu_dc}</h4>
                                  <button onClick={() => setSelectedItem(null)} className="text-gray-400 hover:text-gray-600 text-lg font-bold">×</button>
                                </div>
                                <div className="p-4 space-y-4 text-xs text-neutral-800 leading-relaxed border border-[#CCCCCC] m-3 bg-[#FBFBFB] rounded-sm">
                                  <p className="font-bold text-sm tracking-wide text-neutral-700">THÔNG TIN PHIẾU ĐẶT CỌC</p>
                                  <ul className="space-y-2">
                                    <li>• Mã phiếu cọc: <span className="font-semibold">{selectedItem.ma_phieu_dc}</span></li>
                                    <li>• Số tiền đặt cọc: <span className="font-semibold text-emerald-700">{formatCurrency(selectedItem.so_tien_coc)}</span></li>
                                    <li>• Ngày nhận phòng dự kiến: <span className="font-semibold">{formatDisplayDate(selectedItem.ngay_nhan_phong)}</span></li>
                                    <li>• Hạn thanh toán: <span className="font-semibold">{formatDisplayDateTime(selectedItem.han_thanh_toan)}</span></li>
                                    <li>• Khách hàng: <span className="font-semibold">{selectedItem.hoTen || "Không rõ"} ({selectedItem.soDienThoai || "Không rõ"})</span></li>
                                    <li>• Phòng cọc: <span className="font-semibold">
                                      {selectedItem.rooms && selectedItem.rooms.length > 0
                                        ? selectedItem.rooms.join(", ")
                                        : selectedItem.beds && selectedItem.beds.length > 0
                                          ? selectedItem.beds.join(", ")
                                          : "Chưa chọn"}
                                    </span></li>
                                    <li>• Trạng thái: <span className="font-semibold">{selectedItem.trang_thai}</span></li>
                                    {selectedItem.ly_do_huy && (
                                      <li className="mt-2 pt-2 border-t border-dashed border-red-200 bg-red-50 p-2 rounded text-red-800">
                                        <span className="block font-bold mb-0.5">⚠️ Lý do hủy cọc:</span>
                                        <span>{selectedItem.ly_do_huy}</span>
                                      </li>
                                    )}
                                    {selectedItem.ly_do_tu_choi && (
                                      <li className="mt-2 pt-2 border-t border-dashed border-red-200 bg-red-50 p-2 rounded text-red-800">
                                        <span className="block font-bold mb-0.5">Lý do từ chối cọc:</span>
                                        <span>{selectedItem.ly_do_tu_choi}</span>
                                      </li>
                                    )}
                                    {selectedItem.anh_bill && (
                                      <li className="mt-2 pt-2 border-t border-dashed border-neutral-300">
                                        <span className="block font-bold text-neutral-700 mb-1">Minh chứng giao dịch:</span>
                                        <a href={selectedItem.anh_bill} target="_blank" rel="noopener noreferrer" className="inline-block border border-blue-200 rounded overflow-hidden max-w-[150px] hover:opacity-90">
                                          <img src={selectedItem.anh_bill} alt="Minh chứng" className="max-w-full h-auto object-cover max-h-32" />
                                        </a>
                                      </li>
                                    )}
                                  </ul>
                                </div>
                              </div>
                              <div className="p-3 border-t border-neutral-100 bg-[#F9FAFB] space-y-2">
                                {selectedItem.trang_thai === "Chờ thanh toán" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFormData({ method: "Tiền mặt" });
                                      setActiveModal("payDeposit");
                                    }}
                                    className="w-full bg-[#1447E6] text-white font-bold py-2.5 text-sm hover:bg-[#0f34b2] transition rounded-sm text-center"
                                  >
                                    Xử Lý Thanh Toán Đặt Cọc
                                  </button>
                                )}

                                {role === "Sale" && ["Chờ xử lý", "Chờ thanh toán", "Chờ duyệt", "Đã đặt cọc"].includes(selectedItem.trang_thai) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const reason = window.prompt("Nhập lý do hủy đặt cọc:", "Khách không thuê nữa");
                                      if (reason === null) return; // User clicked Cancel
                                      const confirmCancel = window.confirm("Bạn có chắc chắn muốn hủy phiếu đặt cọc này?");
                                      if (confirmCancel) {
                                        handleAction(
                                          () => cancelDeposit(selectedItem.ma_phieu_dc, { lyDoHuy: reason }),
                                          "Hủy đặt cọc thành công."
                                        );
                                      }
                                    }}
                                    className="w-full bg-red-600 text-white font-bold py-2.5 text-sm hover:bg-red-700 transition rounded-sm text-center"
                                  >
                                    Hủy Đặt Cọc
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => setSelectedItem(null)}
                                  className="w-full bg-neutral-200 text-neutral-700 font-semibold py-2 text-sm hover:bg-neutral-300 transition rounded-sm text-center"
                                >
                                  Đóng
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* 4. Hợp đồng thuê */}
                {activeTab === "hd" && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold">
                        Danh sách hợp đồng thuê
                      </h3>
                      <button
                        className="bg-[#172018] text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800 transition"
                        onClick={() => {
                          resetCreateContractForm();
                          setActiveModal("createContract");
                        }}
                      >
                        Lập hợp đồng mới
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã hợp đồng</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">SĐT</th>
                            <th className="p-3">Tiền thuê/tháng</th>
                            <th className="p-3">Ngày bắt đầu</th>
                            <th className="p-3">Ngày kết thúc</th>
                            <th className="p-3">Số tháng</th>
                            <th className="p-3">Trạng thái</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {contracts.length === 0 ? (
                            <tr>
                              <td
                                colSpan={8}
                                className="p-3 text-center text-neutral-400"
                              >
                                Không có dữ liệu
                              </td>
                            </tr>
                          ) : (
                            contracts
                              .slice((contractsPage - 1) * itemsPerPage, contractsPage * itemsPerPage)
                              .map((c) => (
                                <tr
                                  key={c.maHopDong}
                                  className="cursor-pointer hover:bg-neutral-50"
                                  onClick={() => {
                                    setSelectedItem(c);
                                    setActiveModal("viewDetails");
                                  }}
                                >
                                  <td className="p-3 font-semibold">
                                    {c.maHopDong}
                                  </td>
                                  <td className="p-3">{c.khachHang}</td>
                                  <td className="p-3">{c.soDienThoai}</td>
                                  <td className="p-3">
                                    {formatCurrency(c.tienThuePhongGiuong)}
                                  </td>
                                  <td className="p-3">{c.ngayBD}</td>
                                  <td className="p-3">{c.ngayKT}</td>
                                  <td className="p-3">{c.soThangThue} tháng</td>
                                  <td className="p-3">
                                    <span
                                      className={`px-2.5 py-1 text-xs font-semibold rounded-full ${c.trangThai === "Chờ thanh toán kỳ đầu"
                                        ? "bg-amber-100 text-amber-800"
                                        : c.trangThai === "Chờ bàn giao"
                                          ? "bg-blue-100 text-blue-800"
                                          : c.trangThai === "Đang hoạt động"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-neutral-200 text-neutral-800"
                                        }`}
                                    >
                                      {c.trangThai}
                                    </span>
                                  </td>
                                </tr>
                              ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(
                      contractsPage,
                      Math.ceil(contracts.length / itemsPerPage),
                      contracts.length,
                      "hợp đồng",
                      setContractsPage
                    )}
                  </div>
                )}

                {/* 5. Yêu cầu trả phòng */}
                {activeTab === "ptp" && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold">
                        Danh sách phiếu trả phòng
                      </h3>
                      <button
                        className="bg-[#172018] text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800 transition"
                        onClick={() => {
                          setFormData({});
                          setActiveModal("createCheckoutRequest");
                        }}
                      >
                        Yêu cầu trả phòng
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã phiếu</th>
                            <th className="p-3">Hợp đồng</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">Ngày đăng ký trả</th>
                            <th className="p-3">Lý do</th>
                            <th className="p-3">Trạng thái</th>
                            <th className="p-3 text-right">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {checkouts.length === 0 ? (
                            <tr>
                              <td
                                colSpan={7}
                                className="p-3 text-center text-neutral-400"
                              >
                                Không có dữ liệu
                              </td>
                            </tr>
                          ) : (
                            checkouts.map((c) => (
                              <tr
                                key={c.ma_phieu_tp}
                                className="cursor-pointer hover:bg-neutral-50"
                                onClick={() => {
                                  setSelectedItem(c);
                                  setActiveModal("viewDetails");
                                }}
                              >
                                <td className="p-3 font-semibold">
                                  {c.ma_phieu_tp}
                                </td>
                                <td className="p-3">{c.ma_hop_dong}</td>
                                <td className="p-3">{c.hoTen}</td>
                                <td className="p-3">{formatDisplayDate(c.ngay_dk_tra)}</td>
                                <td className="p-3">{c.ly_do}</td>
                                <td className="p-3">
                                  <span
                                    className={`px-2.5 py-1 text-xs font-semibold rounded-full ${c.trang_thai ===
                                      "Chờ ghi nhận tình trạng tài sản"
                                      ? "bg-neutral-200 text-neutral-800"
                                      : c.trang_thai ===
                                        "Đã ghi nhận tình trạng tài sản"
                                        ? "bg-amber-100 text-amber-800"
                                        : c.trang_thai ===
                                          "Chờ xác nhận bảng đối soát"
                                          ? "bg-blue-100 text-blue-800"
                                          : c.trang_thai ===
                                            "Khách hàng xác nhận"
                                            ? "bg-teal-100 text-teal-800"
                                            : c.trang_thai === "Đã thanh toán"
                                              ? "bg-emerald-100 text-emerald-800"
                                              : c.trang_thai === "Hủy"
                                                ? "bg-red-100 text-red-800"
                                                : "bg-green-100 text-green-800"
                                      }`}
                                  >
                                    {c.trang_thai}
                                  </span>
                                </td>
                                <td
                                  className="p-3 text-right"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {c.trang_thai === "Chờ ghi nhận tình trạng tài sản" && (
                                    <button
                                      className="border border-red-300 text-red-600 px-3 py-1.5 text-xs font-semibold hover:bg-red-50 rounded"
                                      onClick={() => {
                                        if (window.confirm("Bạn có chắc chắn muốn hủy yêu cầu trả phòng này không?")) {
                                          handleAction(
                                            () =>
                                              cancelCheckoutRequest(
                                                c.ma_phieu_tp,
                                              ),
                                            "Đã hủy yêu cầu trả phòng.",
                                          );
                                        }
                                      }}
                                    >
                                      Hủy yêu cầu
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5. Quản trị người dùng */}
                {activeTab === "admin_users" && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold">
                        Danh sách Tài khoản Người dùng
                      </h3>
                      <button
                        className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
                        onClick={() => {
                          setFormData({
                            loai_nd: "sale",
                            trang_thai: "Hoạt động",
                          });
                          setFormMode("create");
                          setActiveTab("admin_user_form");
                        }}
                      >
                        Thêm người dùng mới
                      </button>
                    </div>

                    <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
                      <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                        <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                          <tr>
                            <th className="px-6 py-3">Mã ND</th>
                            <th className="px-6 py-3">Họ tên</th>
                            <th className="px-6 py-3">Email</th>
                            <th className="px-6 py-3">Số điện thoại</th>
                            <th className="px-6 py-3">CCCD</th>
                            <th className="px-6 py-3">Giới tính</th>
                            <th className="px-6 py-3">Ngày sinh</th>
                            <th className="px-6 py-3">Trạng thái</th>
                            <th className="px-6 py-3 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {users.map((u: any) => (
                            <tr
                              key={u.ma_nd}
                              className="cursor-pointer hover:bg-neutral-50"
                              onClick={() => {
                                setSelectedItem(u);
                                setActiveModal("viewDetails");
                              }}
                            >
                              <td className="px-6 py-4 font-mono font-semibold">
                                {u.ma_nd}
                              </td>
                              <td className="px-6 py-4">{u.ho_ten}</td>
                              <td className="px-6 py-4">{u.email}</td>
                              <td className="px-6 py-4">
                                {u.so_dien_thoai || "-"}
                              </td>
                              <td className="px-6 py-4">{u.cccd || "-"}</td>
                              <td className="px-6 py-4">
                                {u.gioi_tinh || "-"}
                              </td>
                              <td className="px-6 py-4">
                                {u.ngay_sinh
                                  ? new Date(u.ngay_sinh).toLocaleDateString(
                                    "vi-VN",
                                  )
                                  : "-"}
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className={`px-2 py-0.5 text-xs font-semibold rounded-full ${u.trang_thai === "Hoạt động" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                                >
                                  {u.trang_thai}
                                </span>
                              </td>
                              <td
                                className="px-6 py-4 text-right space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  className="text-blue-600 hover:underline font-semibold mr-3"
                                  onClick={() => {
                                    setSelectedItem(u);
                                    setFormData({ ...u, mat_khau: "" });
                                    setFormMode("update");
                                    setActiveTab("admin_user_form");
                                  }}
                                >
                                  Sửa
                                </button>
                                <button
                                  className="text-red-600 hover:underline font-semibold"
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        `Bạn có chắc muốn xóa tài khoản "${u.ho_ten}" (${u.email})?\nThao tác này sẽ vô hiệu hóa tài khoản.`,
                                      )
                                    ) {
                                      void handleAction(
                                        () => deleteAdminUser(u.ma_nd),
                                        "Đã xóa tài khoản người dùng thành công.",
                                      );
                                    }
                                  }}
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 6. Quản trị phòng & giường */}
                {activeTab === "admin_rooms" && (
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-semibold">
                          Danh sách Phòng
                        </h3>
                        <button
                          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
                          onClick={() => {
                            setFormData({
                              gioi_tinh_cho_phep: "Nam",
                              so_giuong_toi_da: 4,
                              gia_thue_nguyen_phong: 5000000,
                              trang_thai: "Trống",
                            });
                            setFormMode("create");
                            setActiveTab("admin_room_form");
                          }}
                        >
                          Tạo phòng mới
                        </button>
                      </div>

                      <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
                        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                          <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                            <tr>
                              <th className="px-6 py-3 whitespace-nowrap">Mã phòng</th>
                              <th className="px-6 py-3 whitespace-nowrap">Số phòng</th>
                              <th className="px-6 py-3 whitespace-nowrap">Giới tính cho phép</th>
                              <th className="px-6 py-3 whitespace-nowrap">Số giường tối đa</th>
                              <th className="px-6 py-3 whitespace-nowrap">Số giường đã thuê</th>
                              <th className="px-6 py-3 whitespace-nowrap">
                                Giá thuê nguyên phòng
                              </th>
                              <th className="px-6 py-3 whitespace-nowrap">Trạng thái</th>
                              <th className="px-6 py-3 text-right whitespace-nowrap">Thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-200">
                            {roomsData.rooms.map((r: any) => (
                              <tr
                                key={r.ma_phong}
                                className="cursor-pointer hover:bg-neutral-50"
                                onClick={() => {
                                  setSelectedRoom(r);
                                  setActiveTab("admin_room_details");
                                }}
                              >
                                <td className="px-6 py-4 font-mono font-semibold whitespace-nowrap">
                                  {r.ma_phong}
                                </td>
                                <td className="px-6 py-4 font-bold whitespace-nowrap">
                                  {r.so_phong}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {r.gioi_tinh_cho_phep}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {r.so_giuong_toi_da}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {r.so_giuong_da_thue}
                                </td>
                                <td className="px-6 py-4 text-[#166534] font-semibold whitespace-nowrap">
                                  {formatCurrency(r.gia_thue_nguyen_phong)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span
                                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${r.trang_thai === "Trống"
                                      ? "bg-neutral-100 text-neutral-700"
                                      : r.trang_thai === "Đang xử lý"
                                        ? "bg-amber-100 text-amber-800"
                                        : r.trang_thai === "Đã đặt"
                                          ? "bg-blue-100 text-blue-800"
                                          : r.trang_thai === "Có người ở"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-red-100 text-red-800"
                                      }`}
                                  >
                                    {r.trang_thai}
                                  </span>
                                </td>
                                <td
                                  className="px-6 py-4 text-right space-x-2 whitespace-nowrap"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    className="text-blue-600 hover:underline font-semibold mr-3"
                                    onClick={() => {
                                      setSelectedItem(r);
                                      setFormData({ ...r });
                                      setFormMode("update");
                                      setActiveTab("admin_room_form");
                                    }}
                                  >
                                    Sửa
                                  </button>
                                  <button
                                    className="text-red-600 hover:underline font-semibold"
                                    onClick={() => {
                                      if (
                                        confirm(
                                          `Bạn chắc chắn muốn xóa phòng ${r.so_phong}?`,
                                        )
                                      ) {
                                        void handleAction(
                                          () => deleteAdminRoom(r.ma_phong),
                                          "Đã xóa phòng thành công.",
                                        );
                                      }
                                    }}
                                  >
                                    Xóa
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6.1. Quản trị giường */}
                {activeTab === "admin_beds" && (
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-semibold">
                          Danh sách Giường ngủ
                        </h3>
                        <button
                          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
                          onClick={() => {
                            setFormData({
                              gia_thue_giuong: 1500000,
                              trang_thai: "Trống",
                            });
                            setFormMode("create");
                            setSelectedRoom(null);
                            setActiveTab("admin_bed_form");
                          }}
                        >
                          Thêm giường mới
                        </button>
                      </div>

                      <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
                        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                          <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                            <tr>
                              <th className="px-6 py-3">Mã phòng</th>
                              <th className="px-6 py-3">STT giường</th>
                              <th className="px-6 py-3">Giá thuê giường</th>
                              <th className="px-6 py-3">Trạng thái</th>
                              <th className="px-6 py-3 text-right">Thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-200">
                            {roomsData.beds.map((b: any) => (
                              <tr
                                key={`${b.ma_phong}-${b.stt_giuong}`}
                                className="cursor-pointer hover:bg-neutral-50"
                                onClick={() => {
                                  setSelectedItem(b);
                                  setActiveModal("viewDetails");
                                }}
                              >
                                <td className="px-6 py-4 font-mono font-semibold">
                                  {b.ma_phong}
                                </td>
                                <td className="px-6 py-4 font-bold">
                                  Giường G{b.stt_giuong}
                                </td>
                                <td className="px-6 py-4 text-[#166534] font-semibold">
                                  {formatCurrency(b.gia_thue_giuong)}
                                </td>
                                <td className="px-6 py-4">
                                  <span
                                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${b.trang_thai === "Trống"
                                      ? "bg-neutral-100 text-neutral-700"
                                      : b.trang_thai === "Đang xử lý"
                                        ? "bg-amber-100 text-amber-800"
                                        : b.trang_thai === "Đã đặt"
                                          ? "bg-blue-100 text-blue-800"
                                          : b.trang_thai === "Có người ở"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-red-100 text-red-800"
                                      }`}
                                  >
                                    {b.trang_thai}
                                  </span>
                                </td>
                                <td
                                  className="px-6 py-4 text-right space-x-2"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    className="text-blue-600 hover:underline font-semibold mr-3"
                                    onClick={() => {
                                      setSelectedItem(b);
                                      setFormData({ ...b });
                                      setFormMode("update");
                                      setSelectedRoom(null);
                                      setActiveTab("admin_bed_form");
                                    }}
                                  >
                                    Sửa
                                  </button>
                                  <button
                                    className="text-red-600 hover:underline font-semibold"
                                    onClick={() => {
                                      if (
                                        confirm(
                                          `Bạn chắc chắn muốn xóa giường G${b.stt_giuong} thuộc phòng ${b.ma_phong}?`,
                                        )
                                      ) {
                                        void handleAction(
                                          () =>
                                            deleteAdminBed(
                                              b.ma_phong,
                                              b.stt_giuong,
                                            ),
                                          "Đã xóa giường thành công.",
                                        );
                                      }
                                    }}
                                  >
                                    Xóa
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. Quản trị tài sản */}
                {activeTab === "admin_assets" && (
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-semibold">
                          Danh mục Tài sản Hệ thống
                        </h3>
                        <button
                          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
                          onClick={() => {
                            setFormData({ gia_tien_tai_san: 0 });
                            setFormMode("create");
                            setActiveTab("admin_catalog_asset_form");
                          }}
                        >
                          Thêm tài sản mới
                        </button>
                      </div>

                      <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
                        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                          <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                            <tr>
                              <th className="px-6 py-3">Mã tài sản</th>
                              <th className="px-6 py-3">Tên tài sản</th>
                              <th className="px-6 py-3">Giá tiền trị giá</th>
                              <th className="px-6 py-3 text-right">Thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-200">
                            {assets.map((a: any) => (
                              <tr
                                key={a.ma_tai_san}
                                className="cursor-pointer hover:bg-neutral-50"
                                onClick={() => {
                                  setSelectedItem(a);
                                  setActiveModal("viewDetails");
                                }}
                              >
                                <td className="px-6 py-4 font-mono font-semibold">
                                  {a.ma_tai_san}
                                </td>
                                <td className="px-6 py-4 font-bold">
                                  {a.ten_tai_san}
                                </td>
                                <td className="px-6 py-4">
                                  {formatCurrency(a.gia_tien_tai_san)}
                                </td>
                                <td
                                  className="px-6 py-4 text-right space-x-2"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    className="text-blue-600 hover:underline font-semibold mr-3"
                                    onClick={() => {
                                      setSelectedItem(a);
                                      setFormData({ ...a });
                                      setFormMode("update");
                                      setActiveTab("admin_catalog_asset_form");
                                    }}
                                  >
                                    Sửa
                                  </button>
                                  <button
                                    className="text-red-600 hover:underline font-semibold"
                                    onClick={() => {
                                      if (
                                        confirm(
                                          `Bạn chắc chắn muốn xóa tài sản ${a.ten_tai_san}?`,
                                        )
                                      ) {
                                        void handleAction(
                                          () => deleteAdminAsset(a.ma_tai_san),
                                          "Đã xóa danh mục tài sản.",
                                        );
                                      }
                                    }}
                                  >
                                    Xóa
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="space-y-4 border-t pt-8">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-semibold">
                          Tài sản phân bổ tại các Phòng
                        </h3>
                        <button
                          className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
                          onClick={() => {
                            setFormData({ trang_thai: "Tốt" });
                            setFormMode("create");
                            setActiveTab("admin_asset_form");
                          }}
                        >
                          Phân bổ tài sản vào phòng
                        </button>
                      </div>

                      <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
                        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                          <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                            <tr>
                              <th className="px-6 py-3">Mã phòng</th>
                              <th className="px-6 py-3">STT tài sản</th>
                              <th className="px-6 py-3">Tên tài sản</th>
                              <th className="px-6 py-3">Mã tài sản</th>
                              <th className="px-6 py-3">Trạng thái</th>
                              <th className="px-6 py-3 text-right">Thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-200">
                            {roomAssets.map((ra: any) => (
                              <tr
                                key={`${ra.ma_phong}-${ra.ma_tai_san}-${ra.stt_tai_san}`}
                                className="cursor-pointer hover:bg-neutral-50"
                                onClick={() => {
                                  setSelectedItem(ra);
                                  setActiveModal("viewDetails");
                                }}
                              >
                                <td className="px-6 py-4 font-mono font-semibold">
                                  {ra.ma_phong}
                                </td>
                                <td className="px-6 py-4">
                                  TS#{ra.stt_tai_san}
                                </td>
                                <td className="px-6 py-4 font-bold">
                                  {ra.ten_tai_san}
                                </td>
                                <td className="px-6 py-4 font-mono text-xs">
                                  {ra.ma_tai_san}
                                </td>
                                <td className="px-6 py-4">
                                  <span
                                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${ra.trang_thai === "Tốt"
                                      ? "bg-green-100 text-green-800"
                                      : ra.trang_thai === "Hỏng"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-amber-100 text-amber-800"
                                      }`}
                                  >
                                    {ra.trang_thai}
                                  </span>
                                </td>
                                <td
                                  className="px-6 py-4 text-right space-x-2"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    className="text-blue-600 hover:underline font-semibold mr-3"
                                    onClick={() => {
                                      setSelectedItem(ra);
                                      setFormData({
                                        trang_thai: ra.trang_thai,
                                        reason: "",
                                        severity: "Thường",
                                      });
                                      setFormMode("update");
                                      setActiveTab("admin_asset_form");
                                    }}
                                  >
                                    Cập nhật trạng thái
                                  </button>
                                  <button
                                    className="text-red-600 hover:underline font-semibold"
                                    onClick={() => {
                                      if (
                                        confirm(
                                          `Bạn chắc chắn muốn thu hồi tài sản ${ra.ten_tai_san} (STT ${ra.stt_tai_san}) khỏi phòng ${ra.ma_phong}?`,
                                        )
                                      ) {
                                        void handleAction(
                                          () => unassignAdminAsset(ra),
                                          "Đã thu hồi tài sản khỏi phòng.",
                                        );
                                      }
                                    }}
                                  >
                                    Thu hồi
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* 8. Quản trị dịch vụ */}
                {activeTab === "admin_services" && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold">
                        Quản lý các Dịch vụ & Tiện ích
                      </h3>
                      <button
                        className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
                        onClick={() => {
                          setFormData({ don_gia: 0, tinh_trang: "Đang kinh doanh" });
                          setFormMode("create");
                          setActiveTab("admin_service_form");
                        }}
                      >
                        Thêm dịch vụ mới
                      </button>
                    </div>

                    <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
                      <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                        <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                          <tr>
                            <th className="px-6 py-3">Mã DV</th>
                            <th className="px-6 py-3">Tên dịch vụ</th>
                            <th className="px-6 py-3">Đơn giá</th>
                            <th className="px-6 py-3">Đơn vị tính</th>
                            <th className="px-6 py-3">Tình trạng</th>
                            <th className="px-6 py-3 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {services.map((s: any) => (
                            <tr
                              key={s.ma_dv}
                              className="cursor-pointer hover:bg-neutral-50"
                              onClick={() => {
                                setSelectedItem(s);
                                setActiveModal("viewDetails");
                              }}
                            >
                              <td className="px-6 py-4 font-mono font-semibold">
                                {s.ma_dv}
                              </td>
                              <td className="px-6 py-4 font-bold">
                                {s.ten_dv}
                              </td>
                              <td className="px-6 py-4 text-[#166534] font-semibold">
                                {formatCurrency(s.don_gia)}
                              </td>
                              <td className="px-6 py-4">{s.don_vi_tinh}</td>
                              <td className="px-6 py-4">
                                <span
                                  className={`px-2 py-0.5 text-xs font-semibold rounded-full ${s.tinh_trang === "Đang kinh doanh" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                                >
                                  {s.tinh_trang}
                                </span>
                              </td>
                              <td
                                className="px-6 py-4 text-right space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  className="text-blue-600 hover:underline font-semibold mr-3"
                                  onClick={() => {
                                    setSelectedItem(s);
                                    setFormData({ ...s });
                                    setFormMode("update");
                                    setActiveTab("admin_service_form");
                                  }}
                                >
                                  Sửa
                                </button>
                                <button
                                  className="text-red-600 hover:underline font-semibold"
                                  onClick={() => {
                                    if (
                                      confirm(
                                        `Bạn chắc chắn muốn xóa dịch vụ ${s.ten_dv}?`,
                                      )
                                    ) {
                                      void handleAction(
                                        () => deleteAdminService(s.ma_dv),
                                        "Đã xóa dịch vụ thành công.",
                                      );
                                    }
                                  }}
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 9. Danh mục Nội quy */}
                {activeTab === "admin_rules" && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold">
                        Danh mục nội quy
                      </h3>
                      <button
                        className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
                        onClick={() => {
                          setFormData({ type: "Nội quy", status: "Hoạt động" });
                          setFormMode("create");
                          setActiveTab("admin_rule_form");
                        }}
                      >
                        Thêm nội quy mới
                      </button>
                    </div>

                    <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
                      <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                        <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                          <tr>
                            <th className="px-6 py-3">Mã</th>
                            <th className="px-6 py-3">Phân loại</th>
                            <th className="px-6 py-3">Tên nội dung</th>
                            <th className="px-6 py-3">Chi tiết mô tả</th>
                            <th className="px-6 py-3">Trạng thái</th>
                            <th className="px-6 py-3 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {rules.filter((r: any) => r.type === "Nội quy").map((r: any) => (
                            <tr
                              key={`${r.type}-${r.code}`}
                              className="cursor-pointer hover:bg-neutral-50"
                              onClick={() => {
                                setSelectedItem(r);
                                setActiveModal("viewDetails");
                              }}
                            >
                              <td className="px-6 py-4 font-mono font-semibold">
                                {r.code}
                              </td>
                              <td className="px-6 py-4 font-semibold">
                                {r.type}
                              </td>
                              <td className="px-6 py-4 font-bold">{r.name}</td>
                              <td
                                className="px-6 py-4 max-w-xs truncate"
                                title={r.desc}
                              >
                                {r.desc || "-"}
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className={`px-2 py-0.5 text-xs font-semibold rounded-full ${r.status === "Hoạt động" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                                >
                                  {r.status}
                                </span>
                              </td>
                              <td
                                className="px-6 py-4 text-right space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  className="text-blue-600 hover:underline font-semibold mr-3"
                                  onClick={() => {
                                    setSelectedItem(r);
                                    setFormData({ ...r });
                                    setFormMode("update");
                                    setActiveTab("admin_rule_form");
                                  }}
                                >
                                  Sửa
                                </button>
                                <button
                                  className="text-red-600 hover:underline font-semibold"
                                  onClick={() => {
                                    if (
                                      confirm(
                                        `Bạn chắc chắn muốn xóa ${r.type.toLowerCase()} ${r.name}?`,
                                      )
                                    ) {
                                      void handleAction(
                                        () => deleteAdminRule(r.type, r.code),
                                        "Đã xóa thành công.",
                                      );
                                    }
                                  }}
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 10. Danh mục Điều kiện thuê */}
                {activeTab === "admin_rental_conditions" && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold">
                        Danh mục Điều kiện thuê
                      </h3>
                      <button
                        className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold rounded hover:bg-neutral-800"
                        onClick={() => {
                          setFormData({ type: "Điều kiện thuê", status: "Hoạt động" });
                          setFormMode("create");
                          setActiveTab("admin_rental_condition_form");
                        }}
                      >
                        Thêm điều kiện mới
                      </button>
                    </div>

                    <div className="overflow-x-auto border border-[#d8ded4] rounded bg-white">
                      <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                        <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                          <tr>
                            <th className="px-6 py-3">Mã</th>
                            <th className="px-6 py-3">Phân loại</th>
                            <th className="px-6 py-3">Tên nội dung</th>
                            <th className="px-6 py-3">Chi tiết mô tả</th>
                            <th className="px-6 py-3">Trạng thái</th>
                            <th className="px-6 py-3 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {rules.filter((r: any) => r.type === "Điều kiện thuê").map((r: any) => (
                            <tr
                              key={`${r.type}-${r.code}`}
                              className="cursor-pointer hover:bg-neutral-50"
                              onClick={() => {
                                setSelectedItem(r);
                                setActiveModal("viewDetails");
                              }}
                            >
                              <td className="px-6 py-4 font-mono font-semibold">
                                {r.code}
                              </td>
                              <td className="px-6 py-4 font-semibold">
                                {r.type}
                              </td>
                              <td className="px-6 py-4 font-bold">{r.name}</td>
                              <td
                                className="px-6 py-4 max-w-xs truncate"
                                title={r.desc}
                              >
                                {r.desc || "-"}
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className={`px-2 py-0.5 text-xs font-semibold rounded-full ${r.status === "Hoạt động" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                                >
                                  {r.status}
                                </span>
                              </td>
                              <td
                                className="px-6 py-4 text-right space-x-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  className="text-blue-600 hover:underline font-semibold mr-3"
                                  onClick={() => {
                                    setSelectedItem(r);
                                    setFormData({ ...r });
                                    setFormMode("update");
                                    setActiveTab("admin_rental_condition_form");
                                  }}
                                >
                                  Sửa
                                </button>
                                <button
                                  className="text-red-600 hover:underline font-semibold"
                                  onClick={() => {
                                    if (
                                      confirm(
                                        `Bạn chắc chắn muốn xóa ${r.type.toLowerCase()} ${r.name}?`,
                                      )
                                    ) {
                                      void handleAction(
                                        () => deleteAdminRule(r.type, r.code),
                                        "Đã xóa thành công.",
                                      );
                                    }
                                  }}
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 6.5. Chi tiết quản lý phòng (giường & tài sản trong phòng) */}
                {activeTab === "admin_room_details" &&
                  selectedRoom &&
                  (() => {
                    const currentRoomDetails =
                      roomsData.rooms.find(
                        (r: any) => r.ma_phong === selectedRoom.ma_phong,
                      ) || selectedRoom;
                    return (
                      <div className="space-y-8">
                        {/* Header with Back button */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-4 gap-4">
                          <div className="flex items-center space-x-4">
                            <button
                              onClick={() => {
                                setActiveTab("admin_rooms");
                                setSelectedRoom(null);
                              }}
                              className="flex items-center space-x-1 text-sm font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded px-3 py-1.5 bg-white hover:bg-neutral-50 transition cursor-pointer"
                            >
                              <span>←</span> <span>Quay lại</span>
                            </button>
                            <div>
                              <h3 className="text-xl font-bold text-neutral-900">
                                Cập nhật phòng: Phòng{" "}
                                {currentRoomDetails.so_phong}
                              </h3>
                              <p className="text-xs text-neutral-500 mt-0.5 font-mono">
                                Mã phòng: {currentRoomDetails.ma_phong}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap space-x-6 text-sm text-neutral-600 bg-neutral-50 border border-[#d8ded4] rounded-lg px-4 py-2">
                            <div>
                              <span className="font-semibold text-neutral-500 font-mono">
                                Giới tính:
                              </span>{" "}
                              {currentRoomDetails.gioi_tinh_cho_phep}
                            </div>
                            <div>
                              <span className="font-semibold text-neutral-500 font-mono">
                                Giường tối đa:
                              </span>{" "}
                              {currentRoomDetails.so_giuong_toi_da}
                            </div>
                            <div>
                              <span className="font-semibold text-neutral-500 font-mono">
                                Đã thuê:
                              </span>{" "}
                              {currentRoomDetails.so_giuong_da_thue}
                            </div>
                            <div>
                              <span className="font-semibold text-neutral-500 font-mono">
                                Giá phòng:
                              </span>{" "}
                              <span className="text-[#166534] font-bold font-mono">
                                {formatCurrency(
                                  currentRoomDetails.gia_thue_nguyen_phong,
                                )}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Beds and Assets side-by-side or stacked layout */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          {/* Bed Management Section */}
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <h4 className="text-lg font-bold text-neutral-800">
                                Quản trị Giường ngủ
                              </h4>
                              <button
                                className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold rounded hover:bg-neutral-800 transition cursor-pointer"
                                onClick={() => {
                                  const roomBeds = roomsData.beds.filter(
                                    (b: any) =>
                                      b.ma_phong ===
                                      currentRoomDetails.ma_phong,
                                  );
                                  const nextStt =
                                    roomBeds.reduce(
                                      (max: number, b: any) =>
                                        Math.max(max, Number(b.stt_giuong)),
                                      0,
                                    ) + 1;
                                  setFormData({
                                    ma_phong: currentRoomDetails.ma_phong,
                                    stt_giuong: nextStt,
                                    gia_thue_giuong: 1500000,
                                    trang_thai: "Trống",
                                  });
                                  setFormMode("create");
                                  setActiveTab("admin_bed_form");
                                }}
                              >
                                + Thêm giường
                              </button>
                            </div>

                            <div className="overflow-x-auto border border-[#d8ded4] rounded-lg bg-white">
                              <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                                <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                                  <tr>
                                    <th className="px-4 py-3">STT</th>
                                    <th className="px-4 py-3">
                                      Giá thuê giường
                                    </th>
                                    <th className="px-4 py-3">Trạng thái</th>
                                    <th className="px-4 py-3 text-right">
                                      Thao tác
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200">
                                  {roomsData.beds
                                    .filter(
                                      (b: any) =>
                                        b.ma_phong ===
                                        currentRoomDetails.ma_phong,
                                    )
                                    .map((b: any) => (
                                      <tr
                                        key={`${b.ma_phong}-${b.stt_giuong}`}
                                        className="hover:bg-neutral-50"
                                      >
                                        <td className="px-4 py-3 font-bold">
                                          Giường G{b.stt_giuong}
                                        </td>
                                        <td className="px-4 py-3 text-[#166534] font-semibold font-mono">
                                          {formatCurrency(b.gia_thue_giuong)}
                                        </td>
                                        <td className="px-4 py-3">
                                          <span
                                            className={`px-2 py-0.5 text-xs font-semibold rounded-full ${b.trang_thai === "Trống"
                                              ? "bg-neutral-100 text-neutral-700"
                                              : b.trang_thai === "Đang xử lý"
                                                ? "bg-amber-100 text-amber-800"
                                                : b.trang_thai === "Đã đặt"
                                                  ? "bg-blue-100 text-blue-800"
                                                  : b.trang_thai ===
                                                    "Có người ở"
                                                    ? "bg-green-100 text-green-800"
                                                    : "bg-red-100 text-red-800"
                                              }`}
                                          >
                                            {b.trang_thai}
                                          </span>
                                        </td>
                                        <td className="px-4 py-3 text-right space-x-2">
                                          <button
                                            className="text-blue-600 hover:underline font-semibold"
                                            onClick={() => {
                                              setSelectedItem(b);
                                              setFormData({ ...b });
                                              setFormMode("update");
                                              setActiveTab("admin_bed_form");
                                            }}
                                          >
                                            Sửa
                                          </button>
                                          <button
                                            className="text-red-600 hover:underline font-semibold"
                                            onClick={() => {
                                              if (
                                                confirm(
                                                  `Bạn chắc chắn muốn xóa giường G${b.stt_giuong} thuộc phòng ${b.ma_phong}?`,
                                                )
                                              ) {
                                                void handleAction(
                                                  () =>
                                                    deleteAdminBed(
                                                      b.ma_phong,
                                                      b.stt_giuong,
                                                    ),
                                                  "Đã xóa giường thành công.",
                                                );
                                              }
                                            }}
                                          >
                                            Xóa
                                          </button>
                                        </td>
                                      </tr>
                                    ))}
                                  {roomsData.beds.filter(
                                    (b: any) =>
                                      b.ma_phong ===
                                      currentRoomDetails.ma_phong,
                                  ).length === 0 && (
                                      <tr>
                                        <td
                                          colSpan={4}
                                          className="px-4 py-6 text-center text-neutral-400 text-xs"
                                        >
                                          Chưa có giường nào được thêm vào phòng
                                          này.
                                        </td>
                                      </tr>
                                    )}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* Asset Management Section */}
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <h4 className="text-lg font-bold text-neutral-800">
                                Quản trị Tài sản
                              </h4>
                              <button
                                className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold rounded hover:bg-neutral-800 transition cursor-pointer"
                                onClick={() => {
                                  setFormData({
                                    ma_phong: currentRoomDetails.ma_phong,
                                    trang_thai: "Tốt",
                                  });
                                  setFormMode("create");
                                  setActiveTab("admin_asset_form");
                                }}
                              >
                                + Phân bổ tài sản
                              </button>
                            </div>

                            <div className="overflow-x-auto border border-[#d8ded4] rounded-lg bg-white">
                              <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                                <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                                  <tr>
                                    <th className="px-4 py-3">STT</th>
                                    <th className="px-4 py-3">Tên tài sản</th>
                                    <th className="px-4 py-3">Trạng thái</th>
                                    <th className="px-4 py-3 text-right">
                                      Thao tác
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200">
                                  {roomAssets
                                    .filter(
                                      (ra: any) =>
                                        ra.ma_phong ===
                                        currentRoomDetails.ma_phong,
                                    )
                                    .map((ra: any) => (
                                      <tr
                                        key={`${ra.ma_phong}-${ra.ma_tai_san}-${ra.stt_tai_san}`}
                                        className="hover:bg-neutral-50"
                                      >
                                        <td className="px-4 py-3 font-mono text-xs">
                                          TS#{ra.stt_tai_san}
                                        </td>
                                        <td className="px-4 py-3 font-bold">
                                          {ra.ten_tai_san}
                                        </td>
                                        <td className="px-4 py-3">
                                          <span
                                            className={`px-2 py-0.5 text-xs font-semibold rounded-full ${ra.trang_thai === "Tốt"
                                              ? "bg-green-100 text-green-800"
                                              : ra.trang_thai === "Hỏng"
                                                ? "bg-red-100 text-red-800"
                                                : "bg-amber-100 text-amber-800"
                                              }`}
                                          >
                                            {ra.trang_thai}
                                          </span>
                                        </td>
                                        <td className="px-4 py-3 text-right space-x-2">
                                          <button
                                            className="text-blue-600 hover:underline font-semibold"
                                            onClick={() => {
                                              setSelectedItem(ra);
                                              setFormData({
                                                trang_thai: ra.trang_thai,
                                                reason: "",
                                                severity: "Thường",
                                              });
                                              setFormMode("update");
                                              setActiveTab("admin_asset_form");
                                            }}
                                          >
                                            Cập nhật
                                          </button>
                                          <button
                                            className="text-red-600 hover:underline font-semibold"
                                            onClick={() => {
                                              if (
                                                confirm(
                                                  `Bạn chắc chắn muốn thu hồi tài sản ${ra.ten_tai_san} khỏi phòng ${ra.ma_phong}?`,
                                                )
                                              ) {
                                                void handleAction(
                                                  () => unassignAdminAsset(ra),
                                                  "Đã thu hồi tài sản khỏi phòng.",
                                                );
                                              }
                                            }}
                                          >
                                            Thu hồi
                                          </button>
                                        </td>
                                      </tr>
                                    ))}
                                  {roomAssets.filter(
                                    (ra: any) =>
                                      ra.ma_phong ===
                                      currentRoomDetails.ma_phong,
                                  ).length === 0 && (
                                      <tr>
                                        <td
                                          colSpan={4}
                                          className="px-4 py-6 text-center text-neutral-400 text-xs"
                                        >
                                          Chưa có tài sản nào được phân bổ cho
                                          phòng này.
                                        </td>
                                      </tr>
                                    )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                {/* Inline Forms for System Administration */}
                {activeTab === "admin_user_form" && (
                  <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
                    <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
                      <button
                        onClick={() => {
                          setActiveTab("admin_users");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                        className="hover:text-neutral-900 font-semibold cursor-pointer"
                      >
                        Danh sách người dùng
                      </button>
                      <span>/</span>
                      <span className="font-semibold text-neutral-900">
                        {formMode === "create"
                          ? "Thêm người dùng mới"
                          : "Cập nhật người dùng"}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-neutral-900">
                      {formMode === "create"
                        ? "Thêm Tài Khoản Người Dùng Mới"
                        : "Cập Nhật Thông Tin Người Dùng"}
                    </h3>

                    <div className="space-y-4">
                      {formMode === "create" && (
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Mã Người dùng (tự sinh nếu trống)
                          </label>
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            value={formData.ma_nd || ""}
                            placeholder="Ví dụ: NVSALE005"
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                ma_nd: e.target.value,
                              })
                            }
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Họ và tên *
                        </label>
                        <input
                          type="text"
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                          required
                          placeholder="Nhập họ và tên"
                          value={formData.ho_ten || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, ho_ten: e.target.value })
                          }
                        />
                      </div>
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Email *
                          </label>
                          <input
                            type="email"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            required
                            placeholder="Nhập email"
                            value={formData.email || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                email: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            {formMode === "create" ? "Mật khẩu khởi tạo" : "Mật khẩu mới (để trống nếu không đổi)"}
                          </label>
                          <input
                            type="password"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            placeholder={formMode === "create" ? "Mặc định: 123456" : "Nhập mật khẩu mới..."}
                            value={formData.mat_khau || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                mat_khau: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Số điện thoại
                          </label>
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            placeholder="Nhập số điện thoại"
                            value={formData.so_dien_thoai || ""}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              setFormData({
                                ...formData,
                                so_dien_thoai: val,
                              });
                            }}
                            maxLength={10}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Số CCCD
                          </label>
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            placeholder="Nhập số CCCD"
                            value={formData.cccd || ""}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              setFormData({ ...formData, cccd: val });
                            }}
                            maxLength={12}
                          />
                        </div>
                      </div>
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Giới tính
                          </label>
                          <select
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                            value={formData.gioi_tinh || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                gioi_tinh: e.target.value,
                              })
                            }
                          >
                            <option value="">-- Chọn giới tính --</option>
                            <option value="Nam">Nam</option>
                            <option value="Nữ">Nữ</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Ngày sinh
                          </label>
                          <input
                            type="date"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            value={
                              formData.ngay_sinh
                                ? formData.ngay_sinh.substring(0, 10)
                                : ""
                            }
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                ngay_sinh: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Vai trò hệ thống *
                          </label>
                          <select
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                            value={formData.loai_nd}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                loai_nd: e.target.value,
                              })
                            }
                          >
                            <option value="sale">Nhân viên Sale</option>
                            <option value="accounting">
                              Nhân viên Kế toán
                            </option>
                            <option value="management">Quản lý</option>
                            <option value="staff">Quản trị hệ thống</option>
                            <option value="customer">Khách hàng</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Trạng thái tài khoản *
                          </label>
                          <select
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                            value={formData.trang_thai}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                trang_thai: e.target.value,
                              })
                            }
                          >
                            <option value="Hoạt động">Hoạt động</option>
                            <option value="Khóa">Khóa</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
                        onClick={() => {
                          setActiveTab("admin_users");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                      >
                        Hủy bỏ
                      </button>
                      <button
                        className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
                        onClick={() => {
                          // --- Kiểm tra trường bắt buộc ---
                          if (!formData.ho_ten || !String(formData.ho_ten).trim()) {
                            alert("Họ và tên là bắt buộc.");
                            return;
                          }
                          if (!formData.email || !String(formData.email).trim()) {
                            alert("Email là bắt buộc.");
                            return;
                          }
                          // --- Kiểm tra định dạng email ---
                          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                          if (!emailRegex.test(String(formData.email).trim())) {
                            alert("Email không đúng định dạng.");
                            return;
                          }
                          // --- Kiểm tra số điện thoại ---
                          if (formData.so_dien_thoai) {
                            const cleanPhone = String(formData.so_dien_thoai).replace(/\D/g, "");
                            if (cleanPhone.length !== 10) {
                              alert("Số điện thoại phải có đúng 10 chữ số.");
                              return;
                            }
                          }
                          // --- Kiểm tra CCCD ---
                          if (formData.cccd) {
                            const cleanCCCD = String(formData.cccd).replace(/\D/g, "");
                            if (cleanCCCD.length !== 12) {
                              alert("Số CCCD phải có đúng 12 chữ số.");
                              return;
                            }
                          }
                          // --- Kiểm tra Ngày sinh ---
                          if (formData.ngay_sinh) {
                            const birthDate = new Date(formData.ngay_sinh);
                            if (birthDate > new Date()) {
                              alert("Ngày sinh không hợp lệ (không thể lớn hơn ngày hiện tại).");
                              return;
                            }
                          }
                          // --- Kiểm tra mật khẩu khi tạo mới ---
                          if (formMode === "create") {
                            const pwd = String(formData.mat_khau || "").trim();
                            if (pwd.length === 0) {
                              // Dùng mặc định 123456 nếu để trống → hợp lệ
                            } else if (pwd.length < 6) {
                              alert("Mật khẩu phải có ít nhất 6 ký tự.");
                              return;
                            } else if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
                              alert("Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số.");
                              return;
                            }
                          }
                          // --- Kiểm tra mật khẩu khi cập nhật (nếu có nhập) ---
                          if (formMode === "update" && formData.mat_khau && String(formData.mat_khau).trim().length > 0) {
                            const pwd = String(formData.mat_khau).trim();
                            if (pwd.length < 6) {
                              alert("Mật khẩu mới phải có ít nhất 6 ký tự.");
                              return;
                            }
                            if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
                              alert("Mật khẩu mới phải chứa ít nhất 1 chữ cái và 1 chữ số.");
                              return;
                            }
                          }
                          // --- Gửi request ---
                          if (formMode === "create") {
                            void handleAction(
                              () => createAdminUser(formData),
                              "Đã thêm người dùng thành công.",
                            );
                          } else {
                            void handleAction(
                              () =>
                                updateAdminUser(selectedItem.ma_nd, formData),
                              "Đã cập nhật thông tin người dùng.",
                            );
                          }
                          setActiveTab("admin_users");
                        }}
                        disabled={actionBusy}
                      >
                        Lưu người dùng
                      </button>
                    </div>
                  </div>
                )}



                {activeTab === "admin_room_form" && (
                  <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
                    <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
                      <button
                        onClick={() => {
                          setActiveTab("admin_rooms");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                        className="hover:text-neutral-900 font-semibold cursor-pointer"
                      >
                        Danh sách phòng
                      </button>
                      <span>/</span>
                      <span className="font-semibold text-neutral-900">
                        {formMode === "create"
                          ? "Thêm phòng mới"
                          : "Cập nhật phòng"}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-neutral-900">
                      {formMode === "create"
                        ? "Tạo Phòng Mới"
                        : "Cập Nhật Phòng"}
                    </h3>

                    <div className="space-y-4">
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Số phòng *
                          </label>
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            required
                            placeholder="Ví dụ: P101"
                            value={formData.so_phong || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                so_phong: e.target.value,
                              })
                            }
                          />
                        </div>
                        {formMode === "create" && (
                          <div>
                            <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                              Mã phòng (tự tạo nếu trống)
                            </label>
                            <input
                              type="text"
                              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                              placeholder="Ví dụ: PH_101"
                              value={formData.ma_phong || ""}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  ma_phong: e.target.value,
                                })
                              }
                            />
                          </div>
                        )}
                      </div>
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Giới tính cho phép *
                          </label>
                          <select
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                            value={formData.gioi_tinh_cho_phep}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                gioi_tinh_cho_phep: e.target.value,
                              })
                            }
                          >
                            <option value="Nam">Nam</option>
                            <option value="Nữ">Nữ</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Số giường tối đa *
                          </label>
                          <input
                            type="number"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            required
                            placeholder="Nhập số lượng (VD: 4)"
                            value={formData.so_giuong_toi_da || 0}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                so_giuong_toi_da: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Giá thuê nguyên phòng (VNĐ) *
                        </label>
                        <input
                          type="number"
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                          required
                          placeholder="Nhập giá thuê"
                          value={formData.gia_thue_nguyen_phong || 0}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              gia_thue_nguyen_phong: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Mô tả phòng
                        </label>
                        <textarea
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 h-24"
                          placeholder="Nhập mô tả (view, tiện ích...)"
                          value={formData.mo_ta_phong || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              mo_ta_phong: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Trạng thái phòng *
                        </label>
                        <select
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                          value={formData.trang_thai}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              trang_thai: e.target.value,
                            })
                          }
                        >
                          <option value="Trống">Trống</option>
                          <option value="Đang bảo trì">Đang bảo trì</option>
                          <option value="Đang xử lý">Đang xử lý</option>
                          <option value="Đã đặt">Đã đặt</option>
                          <option value="Có người ở">Có người ở</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
                        onClick={() => {
                          setActiveTab("admin_rooms");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                      >
                        Hủy bỏ
                      </button>
                      <button
                        className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
                        onClick={() => {
                          if (formMode === "create") {
                            void handleAction(
                              () => createAdminRoom(formData),
                              "Tạo phòng mới thành công.",
                            );
                          } else {
                            void handleAction(
                              () =>
                                updateAdminRoom(
                                  selectedItem.ma_phong,
                                  formData,
                                ),
                              "Cập nhật phòng thành công.",
                            );
                          }
                          setActiveTab("admin_rooms");
                        }}
                        disabled={actionBusy}
                      >
                        Lưu phòng
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "admin_bed_form" && (
                  <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
                    <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
                      <button
                        onClick={() => {
                          setActiveTab("admin_rooms");
                          setSelectedRoom(null);
                        }}
                        className="hover:text-neutral-900 font-semibold cursor-pointer"
                      >
                        Danh sách phòng
                      </button>
                      {selectedRoom && (
                        <>
                          <span>/</span>
                          <button
                            onClick={() => setActiveTab("admin_room_details")}
                            className="hover:text-neutral-900 font-semibold cursor-pointer"
                          >
                            Chi tiết phòng {selectedRoom.so_phong}
                          </button>
                        </>
                      )}
                      <span>/</span>
                      <span className="font-semibold text-neutral-900">
                        {formMode === "create"
                          ? "Thêm giường mới"
                          : `Cập nhật giường G${selectedItem?.stt_giuong}`}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-neutral-900">
                      {formMode === "create"
                        ? (selectedRoom ? "Thêm Giường Mới Vào Phòng" : "Tạo Giường Mới")
                        : `Cập Nhật Giường G${selectedItem?.stt_giuong}`}
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Phòng trang bị *
                        </label>
                        {selectedRoom ? (
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
                            readOnly
                            value={`Phòng ${selectedRoom.so_phong} (${selectedRoom.ma_phong})`}
                          />
                        ) : formMode === "create" ? (
                          <select
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white font-semibold"
                            value={formData.ma_phong || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                ma_phong: e.target.value,
                              })
                            }
                          >
                            <option value="">-- Chọn phòng trang bị --</option>
                            {roomsData.rooms.map((r: any) => (
                              <option key={r.ma_phong} value={r.ma_phong}>
                                Phòng {r.so_phong} ({r.ma_phong})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
                            readOnly
                            value={`Phòng ${roomsData.rooms.find((r: any) => r.ma_phong === formData.ma_phong)?.so_phong || ""} (${formData.ma_phong})`}
                          />
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Số thứ tự giường *
                        </label>
                        <input
                          type="number"
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                          required
                          placeholder="VD: 3"
                          disabled={formMode === "update"}
                          value={formData.stt_giuong || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              stt_giuong: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Giá thuê giường (VNĐ) *
                        </label>
                        <input
                          type="number"
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                          required
                          placeholder="Nhập giá thuê"
                          value={formData.gia_thue_giuong || 0}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              gia_thue_giuong: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Trạng thái giường *
                        </label>
                        <select
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                          value={formData.trang_thai || "Trống"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              trang_thai: e.target.value,
                            })
                          }
                        >
                          <option value="Trống">Trống</option>
                          <option value="Đang xử lý">Đang xử lý</option>
                          <option value="Đã đặt">Đã đặt</option>
                          <option value="Có người ở">Có người ở</option>
                          <option value="Bảo trì">Bảo trì</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
                        onClick={() => {
                          if (selectedRoom) {
                            setActiveTab("admin_room_details");
                          } else {
                            setActiveTab("admin_beds");
                          }
                          setFormData({});
                          setSelectedItem(null);
                        }}
                      >
                        Hủy bỏ
                      </button>
                      <button
                        className="bg-neutral-900 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
                        onClick={() => {
                          if (!formData.ma_phong) {
                            alert("Vui lòng chọn phòng trang bị.");
                            return;
                          }
                          if (formMode === "create") {
                            void handleAction(
                              () => createAdminBed(formData),
                              "Thêm giường mới thành công.",
                            );
                          } else {
                            void handleAction(
                              () =>
                                updateAdminBed(
                                  selectedItem.ma_phong,
                                  selectedItem.stt_giuong,
                                  formData,
                                ),
                              "Cập nhật giường thành công.",
                            );
                          }
                          if (selectedRoom) {
                            setActiveTab("admin_room_details");
                          } else {
                            setActiveTab("admin_beds");
                          }
                        }}
                        disabled={actionBusy}
                      >
                        Lưu giường
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "admin_asset_form" && (
                  <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
                    <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
                      <button
                        onClick={() => {
                          setActiveTab("admin_rooms");
                          setSelectedRoom(null);
                        }}
                        className="hover:text-neutral-900 font-semibold cursor-pointer"
                      >
                        Danh sách phòng
                      </button>
                      {selectedRoom && (
                        <>
                          <span>/</span>
                          <button
                            onClick={() => setActiveTab("admin_room_details")}
                            className="hover:text-neutral-900 font-semibold cursor-pointer"
                          >
                            Chi tiết phòng {selectedRoom.so_phong}
                          </button>
                        </>
                      )}
                      <span>/</span>
                      <span className="font-semibold text-neutral-900">
                        {formMode === "create"
                          ? "Thêm tài sản vào phòng"
                          : "Cập nhật trạng thái tài sản"}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-neutral-900">
                      {formMode === "create"
                        ? "Phân Bổ Tài Sản Vào Phòng"
                        : `Cập Nhật Trạng Thái: ${selectedItem?.ten_tai_san}`}
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Phòng trang bị *
                        </label>
                        {selectedRoom ? (
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
                            readOnly
                            value={`Phòng ${selectedRoom.so_phong} (${selectedRoom.ma_phong})`}
                          />
                        ) : formMode === "create" ? (
                          <select
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white font-semibold"
                            value={formData.ma_phong || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                ma_phong: e.target.value,
                              })
                            }
                          >
                            <option value="">-- Chọn phòng trang bị --</option>
                            {roomsData.rooms.map((r: any) => (
                              <option key={r.ma_phong} value={r.ma_phong}>
                                Phòng {r.so_phong} ({r.ma_phong})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
                            readOnly
                            value={`Phòng ${roomsData.rooms.find((r: any) => r.ma_phong === formData.ma_phong || r.ma_phong === selectedItem?.ma_phong)?.so_phong || ""} (${formData.ma_phong || selectedItem?.ma_phong})`}
                          />
                        )}
                      </div>
                      {formMode === "create" ? (
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Chọn loại tài sản *
                          </label>
                          <select
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                            required
                            value={formData.ma_tai_san || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                ma_tai_san: e.target.value,
                              })
                            }
                          >
                            <option value="">-- Chọn tài sản --</option>
                            {assets.map((a: any) => (
                              <option key={a.ma_tai_san} value={a.ma_tai_san}>
                                {a.ten_tai_san} ({a.ma_tai_san})
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Tài sản
                          </label>
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-semibold"
                            readOnly
                            value={`${selectedItem?.ten_tai_san} (STT: ${selectedItem?.stt_tai_san})`}
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Trạng thái tài sản *
                        </label>
                        <select
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                          value={formData.trang_thai || "Tốt"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              trang_thai: e.target.value,
                            })
                          }
                        >
                          <option value="Tốt">Tốt</option>
                          <option value="Hỏng">Hỏng</option>
                          <option value="Đang bảo trì">Đang bảo trì</option>
                        </select>
                      </div>

                      {formMode === "update" &&
                        (formData.trang_thai === "Hỏng" ||
                          formData.trang_thai === "Đang bảo trì") && (
                          <div className="space-y-3 bg-red-50/50 border border-red-100 rounded-lg p-4">
                            <p className="text-xs font-bold text-red-800 uppercase font-mono">
                              Tạo phiếu bảo trì/sửa chữa tài sản
                            </p>
                            <div>
                              <label className="block text-xs font-semibold mb-1 text-neutral-600 font-mono">
                                Lý do hư hỏng / bảo trì *
                              </label>
                              <input
                                type="text"
                                className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-red-600 bg-white"
                                required
                                placeholder="Nhập lý do chi tiết..."
                                value={formData.reason || ""}
                                onChange={(e) =>
                                  setFormData({
                                    ...formData,
                                    reason: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold mb-1 text-neutral-600 font-mono">
                                Mức độ hư hỏng *
                              </label>
                              <select
                                className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-red-600 bg-white"
                                value={formData.severity || "Thường"}
                                onChange={(e) =>
                                  setFormData({
                                    ...formData,
                                    severity: e.target.value,
                                  })
                                }
                              >
                                <option value="Thường">Thường</option>
                                <option value="Nghiêm trọng">
                                  Nghiêm trọng
                                </option>
                              </select>
                            </div>
                          </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
                        onClick={() => {
                          if (selectedRoom) {
                            setActiveTab("admin_room_details");
                          } else {
                            setActiveTab("admin_assets");
                          }
                          setFormData({});
                          setSelectedItem(null);
                        }}
                      >
                        Hủy bỏ
                      </button>
                      <button
                        className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
                        onClick={() => {
                          if (!formData.ma_phong && !selectedItem?.ma_phong) {
                            alert("Vui lòng chọn phòng trang bị.");
                            return;
                          }
                          if (formMode === "create") {
                            void handleAction(
                              () => assignAdminAsset(formData),
                              "Đã phân bổ tài sản vào phòng.",
                            );
                          } else {
                            void handleAction(
                              () =>
                                updateRoomAssetStatus(
                                  selectedItem.ma_phong || formData.ma_phong,
                                  selectedItem.ma_tai_san,
                                  selectedItem.stt_tai_san,
                                  formData,
                                ),
                              "Cập nhật trạng thái tài sản thành công.",
                            );
                          }
                          if (selectedRoom) {
                            setActiveTab("admin_room_details");
                          } else {
                            setActiveTab("admin_assets");
                          }
                        }}
                        disabled={actionBusy}
                      >
                        Lưu tài sản
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "admin_catalog_asset_form" && (
                  <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
                    <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
                      <button
                        onClick={() => {
                          setActiveTab("admin_assets");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                        className="hover:text-neutral-900 font-semibold cursor-pointer"
                      >
                        Danh mục tài sản
                      </button>
                      <span>/</span>
                      <span className="font-semibold text-neutral-900">
                        {formMode === "create"
                          ? "Thêm tài sản mới"
                          : "Cập nhật tài sản"}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-neutral-900">
                      {formMode === "create"
                        ? "Thêm Danh Mục Tài Sản Mới"
                        : "Cập Nhật Danh Mục Tài Sản"}
                    </h3>

                    <div className="space-y-4">
                      {formMode === "create" && (
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Mã tài sản (tự tạo nếu trống)
                          </label>
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            placeholder="Ví dụ: TS_005"
                            value={formData.ma_tai_san || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                ma_tai_san: e.target.value,
                              })
                            }
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Tên tài sản *
                        </label>
                        <input
                          type="text"
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                          required
                          placeholder="Nhập tên tài sản (VD: Máy lạnh Daikin 1.5 HP)"
                          value={formData.ten_tai_san || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              ten_tai_san: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Giá trị tài sản (VNĐ) *
                        </label>
                        <input
                          type="number"
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                          required
                          placeholder="Nhập giá trị tài sản"
                          value={formData.gia_tien_tai_san || 0}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              gia_tien_tai_san: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
                        onClick={() => {
                          setActiveTab("admin_assets");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                      >
                        Hủy bỏ
                      </button>
                      <button
                        className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
                        onClick={() => {
                          if (formMode === "create") {
                            void handleAction(
                              () => createAdminAsset(formData),
                              "Thêm tài sản mới thành công.",
                            );
                          } else {
                            void handleAction(
                              () =>
                                updateAdminAsset(
                                  selectedItem.ma_tai_san,
                                  formData,
                                ),
                              "Cập nhật tài sản thành công.",
                            );
                          }
                          setActiveTab("admin_assets");
                        }}
                        disabled={actionBusy}
                      >
                        Lưu tài sản
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "admin_service_form" && (
                  <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
                    <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
                      <button
                        onClick={() => {
                          setActiveTab("admin_services");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                        className="hover:text-neutral-900 font-semibold cursor-pointer"
                      >
                        Quản lý dịch vụ
                      </button>
                      <span>/</span>
                      <span className="font-semibold text-neutral-900">
                        {formMode === "create"
                          ? "Thêm dịch vụ mới"
                          : "Cập nhật dịch vụ"}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-neutral-900">
                      {formMode === "create"
                        ? "Thêm Dịch Vụ Tiện Ích Mới"
                        : "Cập Nhật Dịch Vụ"}
                    </h3>

                    <div className="space-y-4">
                      {formMode === "create" && (
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Mã dịch vụ (tự tạo nếu trống)
                          </label>
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            placeholder="Ví dụ: DV_006"
                            value={formData.ma_dv || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                ma_dv: e.target.value,
                              })
                            }
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Tên dịch vụ *
                        </label>
                        <input
                          type="text"
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                          required
                          placeholder="Nhập tên dịch vụ (VD: Tiền Rác)"
                          value={formData.ten_dv || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, ten_dv: e.target.value })
                          }
                        />
                      </div>
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Đơn giá (VNĐ) *
                          </label>
                          <input
                            type="number"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            required
                            placeholder="Nhập số tiền"
                            value={formData.don_gia || 0}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                don_gia: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Đơn vị tính *
                          </label>
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                            required
                            placeholder="VD: Tháng, Người, kWh..."
                            value={formData.don_vi_tinh || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                don_vi_tinh: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Tình trạng *
                        </label>
                        <select
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                          value={formData.tinh_trang}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              tinh_trang: e.target.value,
                            })
                          }
                        >
                          <option value="Đang kinh doanh">Đang kinh doanh</option>
                          <option value="Ngừng kinh doanh">Ngừng kinh doanh</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
                        onClick={() => {
                          setActiveTab("admin_services");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                      >
                        Hủy bỏ
                      </button>
                      <button
                        className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
                        onClick={() => {
                          if (formMode === "create") {
                            void handleAction(
                              () => createAdminService(formData),
                              "Đã thêm dịch vụ thành công.",
                            );
                          } else {
                            void handleAction(
                              () =>
                                updateAdminService(
                                  selectedItem.ma_dv,
                                  formData,
                                ),
                              "Cập nhật dịch vụ thành công.",
                            );
                          }
                          setActiveTab("admin_services");
                        }}
                        disabled={actionBusy}
                      >
                        Lưu dịch vụ
                      </button>
                    </div>
                  </div>
                )}

                {(activeTab === "admin_rule_form" || activeTab === "admin_rental_condition_form") && (
                  <div className="space-y-6 max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-sm">
                    <div className="flex items-center space-x-2 text-sm text-neutral-500 border-b pb-4">
                      <button
                        onClick={() => {
                          setActiveTab(activeTab === "admin_rental_condition_form" ? "admin_rental_conditions" : "admin_rules");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                        className="hover:text-neutral-900 font-semibold cursor-pointer"
                      >
                        {activeTab === "admin_rental_condition_form" ? "Danh mục Điều kiện thuê" : "Danh mục Nội quy"}
                      </button>
                      <span>/</span>
                      <span className="font-semibold text-neutral-900">
                        {formMode === "create"
                          ? "Thêm nội dung mới"
                          : "Cập nhật nội dung"}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-neutral-900">
                      {formMode === "create"
                        ? (activeTab === "admin_rental_condition_form" ? "Thêm Điều Kiện Thuê" : "Thêm Nội Quy")
                        : (activeTab === "admin_rental_condition_form" ? "Cập Nhật Điều Kiện Thuê" : "Cập Nhật Nội Quy")}
                    </h3>

                    <div className="space-y-4">
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Phân loại *
                          </label>
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
                            readOnly
                            value={formData.type || ""}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                            Mã nội dung (tự tạo nếu trống)
                          </label>
                          {formMode === "create" ? (
                            <input
                              type="text"
                              className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                              placeholder="Ví dụ: NQ_003 hoặc DKT_001"
                              value={formData.code || ""}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  code: e.target.value,
                                })
                              }
                            />
                          ) : (
                            <input
                              type="text"
                              className="w-full border border-neutral-300 rounded p-2 text-sm bg-neutral-50 focus:outline-none text-neutral-500 font-bold font-mono"
                              readOnly
                              value={selectedItem?.code}
                            />
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Tên nội dung *
                        </label>
                        <input
                          type="text"
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900"
                          required
                          placeholder="Nhập tên nội quy hoặc tên điều kiện"
                          value={formData.name || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Mô tả chi tiết *
                        </label>
                        <textarea
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 h-24"
                          required
                          placeholder="Nhập nội dung chi tiết mô tả quy định..."
                          value={formData.desc || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, desc: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-neutral-600 font-mono">
                          Trạng thái áp dụng *
                        </label>
                        <select
                          className="w-full border border-neutral-300 rounded p-2 text-sm focus:outline-none focus:border-neutral-900 bg-white"
                          value={formData.status}
                          onChange={(e) =>
                            setFormData({ ...formData, status: e.target.value })
                          }
                        >
                          <option value="Hoạt động">Hoạt động</option>
                          <option value="Ngừng áp dụng">Ngừng áp dụng</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        className="border border-neutral-300 rounded px-5 py-2 text-sm hover:bg-neutral-50 font-semibold cursor-pointer"
                        onClick={() => {
                          setActiveTab(activeTab === "admin_rental_condition_form" ? "admin_rental_conditions" : "admin_rules");
                          setFormData({});
                          setSelectedItem(null);
                        }}
                      >
                        Hủy bỏ
                      </button>
                      <button
                        className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
                        onClick={() => {
                          if (!formData.name || !String(formData.name).trim()) {
                            alert("Vui lòng nhập tên nội dung.");
                            return;
                          }
                          if (!formData.desc || !String(formData.desc).trim()) {
                            alert("Vui lòng nhập mô tả chi tiết.");
                            return;
                          }

                          if (formMode === "create") {
                            void handleAction(
                              () => createAdminRule(formData),
                              "Thêm nội dung thành công.",
                            );
                          } else {
                            void handleAction(
                              () =>
                                updateAdminRule(
                                  selectedItem.type,
                                  selectedItem.code,
                                  formData,
                                ),
                              "Cập nhật thành công.",
                            );
                          }
                          setActiveTab(activeTab === "admin_rental_condition_form" ? "admin_rental_conditions" : "admin_rules");
                        }}
                        disabled={actionBusy}
                      >
                        Lưu nội dung
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ACCOUNTING TABS */}
            {role === "Kế toán" && (
              <>
                {/* 1. Xử lý tiền cọc */}
                {activeTab === "duyet_coc" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">
                      Duyệt và xử lý tiền đặt cọc
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã phiếu</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">Hạn thanh toán</th>
                            <th className="p-3">Số tiền cọc</th>
                            <th className="p-3">Trạng thái</th>
                            <th className="p-3 text-right">Duyệt</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {deposits.filter((d) =>
                            ["Chờ xử lý", "Chờ thanh toán"].includes(
                              d.trang_thai,
                            ),
                          ).length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="p-3 text-center text-neutral-400"
                              >
                                Không có phiếu cọc chờ xử lý
                              </td>
                            </tr>
                          ) : (
                            deposits
                              .filter((d) =>
                                ["Chờ xử lý", "Chờ thanh toán"].includes(
                                  d.trang_thai,
                                ),
                              )
                              .map((d) => (
                                <tr
                                  key={d.ma_phieu_dc}
                                  className="cursor-pointer hover:bg-neutral-50"
                                  onClick={() => {
                                    setSelectedItem(d);
                                    setActiveModal("viewDetails");
                                  }}
                                >
                                  <td className="p-3 font-semibold">
                                    {d.ma_phieu_dc}
                                  </td>
                                  <td className="p-3">{d.hoTen}</td>
                                  <td className="p-3">
                                    {new Date(d.han_thanh_toan).toLocaleString(
                                      "vi-VN",
                                    )}
                                  </td>
                                  <td className="p-3">
                                    {d.so_tien_coc > 0
                                      ? formatCurrency(d.so_tien_coc)
                                      : "Chưa tính"}
                                  </td>
                                  <td className="p-3">
                                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                                      {d.trang_thai}
                                    </span>
                                  </td>
                                  <td
                                    className="p-3 text-right"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {d.trang_thai === "Chờ xử lý" && (
                                      <button
                                        className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                                        onClick={() =>
                                          handleAction(
                                            () =>
                                              processDepositAmount(
                                                d.ma_phieu_dc,
                                              ),
                                            "Đã tính toán và phê duyệt mức đặt cọc (2 tháng tiền thuê).",
                                          )
                                        }
                                      >
                                        Tính & Duyệt tiền cọc
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 2. Hợp đồng & Phiếu thu */}
                {activeTab === "hd_pt" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">
                      Quản lý hóa đơn & Phiếu thu
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã hợp đồng</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">Phòng/Giường</th>
                            <th className="p-3">Tiền thuê</th>
                            <th className="p-3">Trạng thái HĐ</th>
                            <th className="p-3 text-right">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {contracts.map((c) => (
                            <tr
                              key={c.maHopDong}
                              className="cursor-pointer hover:bg-neutral-50"
                              onClick={() => {
                                setSelectedItem(c);
                                setActiveModal("viewDetails");
                              }}
                            >
                              <td className="p-3 font-semibold">
                                {c.maHopDong}
                              </td>
                              <td className="p-3">{c.khachHang}</td>
                              <td className="p-3">{c.phongGiuong}</td>
                              <td className="p-3">
                                {formatCurrency(c.tienThuePhongGiuong)}
                              </td>
                              <td className="p-3">
                                <span
                                  className={`px-2.5 py-1 text-xs font-semibold rounded-full ${c.trangThai === "Chờ thanh toán kỳ đầu"
                                    ? "bg-amber-100 text-amber-800"
                                    : c.trangThai === "Chờ bàn giao"
                                      ? "bg-blue-100 text-blue-800"
                                      : c.trangThai === "Đang hoạt động"
                                        ? "bg-green-100 text-green-800"
                                        : "bg-neutral-200 text-neutral-800"
                                    }`}
                                >
                                  {c.trangThai}
                                </span>
                              </td>
                              <td
                                className="p-3"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    className="border border-neutral-300 px-2.5 py-1.5 text-xs font-semibold rounded hover:bg-neutral-50"
                                    onClick={async () => {
                                      setSelectedItem(c);
                                      const list = await fetchReceipts(
                                        c.maHopDong,
                                      );
                                      setReceiptsList(list);
                                      setActiveModal("receipts");
                                    }}
                                  >
                                    Lịch sử phiếu thu
                                  </button>
                                  {c.trangThai === "Chờ thanh toán kỳ đầu" && (
                                    <button
                                      className="bg-neutral-900 text-white px-2.5 py-1.5 text-xs font-semibold rounded hover:bg-neutral-800"
                                      onClick={() => {
                                        setSelectedItem(c);
                                        setApiError("");
                                        setFormData({
                                          total:
                                            Number(c.tienThuePhongGiuong || 0) +
                                            450000,
                                          paymentMethod: "Tiền mặt",
                                        });
                                        setActiveModal("createInitialReceipt");
                                      }}
                                    >
                                      Thực hiện lập phiếu thu
                                    </button>
                                  )}
                                  {c.trangThai === "Đang hoạt động" && (
                                    <button
                                      className="bg-emerald-700 text-white px-2.5 py-1.5 text-xs font-semibold rounded hover:bg-emerald-800"
                                      onClick={() => {
                                        setSelectedItem(c);
                                        setFormData({
                                          dienCu: 100,
                                          dienMoi: 150,
                                          nuocCu: 20,
                                          nuocMoi: 25,
                                        });
                                        setActiveModal("createMonthlyReceipt");
                                      }}
                                    >
                                      Lập hóa đơn điện nước
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 3. Đối soát trả phòng */}
                {activeTab === "doi_soat" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">
                      Đối soát & Giao dịch thanh lý trả phòng
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã phiếu trả phòng</th>
                            <th className="p-3">Hợp đồng</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">Ngày đăng ký trả</th>
                            <th className="p-3">Trạng thái phiếu</th>
                            <th className="p-3 text-right">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {checkouts.map((c) => (
                            <tr
                              key={c.ma_phieu_tp}
                              className="cursor-pointer hover:bg-neutral-50"
                              onClick={() => {
                                setSelectedItem(c);
                                setActiveModal("viewDetails");
                              }}
                            >
                              <td className="p-3 font-semibold">
                                {c.ma_phieu_tp}
                              </td>
                              <td className="p-3">{c.ma_hop_dong}</td>
                              <td className="p-3">{c.hoTen}</td>
                              <td className="p-3">{formatDisplayDate(c.ngay_dk_tra)}</td>
                              <td className="p-3">
                                <span
                                  className={`px-2.5 py-1 text-xs font-semibold rounded-full ${c.trang_thai ===
                                    "Chờ ghi nhận tình trạng tài sản"
                                    ? "bg-neutral-200 text-neutral-800"
                                    : c.trang_thai ===
                                      "Đã ghi nhận tình trạng tài sản"
                                      ? "bg-amber-100 text-amber-800"
                                      : c.trang_thai ===
                                        "Chờ xác nhận bảng đối soát"
                                        ? "bg-blue-100 text-blue-800"
                                        : c.trang_thai ===
                                          "Khách hàng xác nhận"
                                          ? "bg-teal-100 text-teal-800"
                                          : c.trang_thai === "Đã thanh toán"
                                            ? "bg-emerald-100 text-emerald-800"
                                            : "bg-green-100 text-green-800"
                                    }`}
                                >
                                  {c.trang_thai}
                                </span>
                              </td>
                              <td
                                className="p-3 text-right"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {c.trang_thai ===
                                  "Đã ghi nhận tình trạng tài sản" && (
                                    <button
                                      className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                                      onClick={() => {
                                        const calculateRefundRate = (item: any) => {
                                          if (!item.ngay_dk_tra || !item.ngayBD || !item.ngayKT) return "100";
                                          const ngayDkTraStr = String(item.ngay_dk_tra).substring(0, 10);
                                          const ngayBDStr = String(item.ngayBD).substring(0, 10);
                                          const ngayKTStr = String(item.ngayKT).substring(0, 10);
                                          
                                          if (ngayDkTraStr <= ngayBDStr) return "80"; // Dừng thuê trước khi nhận phòng
                                          if (ngayDkTraStr >= ngayKTStr) return "100"; // Hết hạn HĐ đúng cam kết
                                          
                                          const durationMonths = Number(item.soThangThue || 0);
                                          if (durationMonths >= 6) return "70"; // Dừng thuê, HĐ trên 6 tháng
                                          return "50"; // Dừng thuê, HĐ dưới 6 tháng
                                        };
                                        const calculatedRate = calculateRefundRate(c);

                                        setSelectedItem(c);
                                        setFormData({
                                          refundRate: calculatedRate,
                                          rentDebt: 0,
                                          electricityDebt: 0,
                                          waterDebt: 0,
                                          otherDebt: 0,
                                          penaltyDebt: 0,
                                          maKeToan: currentUser.id,
                                          damages: c.damages
                                            ? c.damages.map((d: any) => ({
                                              ...d,
                                            }))
                                            : [],
                                        });
                                        setActiveModal(
                                          "createCheckoutDiscrepancy",
                                        );
                                      }}
                                    >
                                      Lập bảng đối soát
                                    </button>
                                  )}

                                {c.trang_thai === "Chờ xác nhận bảng đối soát" && (
                                  <button
                                    className="bg-amber-600 text-white px-3 py-1.5 text-xs font-semibold hover:bg-amber-700 rounded mr-2"
                                    onClick={() => {
                                      setSelectedItem(c);
                                      setFormData({
                                        refundRate: c.ty_le_hoan_coc <= 1 ? String(c.ty_le_hoan_coc * 100) : String(c.ty_le_hoan_coc || 100),
                                        rentDebt: Number(c.tien_thue_no || 0),
                                        electricityDebt: Number(c.tien_dien_no || 0),
                                        waterDebt: Number(c.tien_nuoc_no || 0),
                                        otherDebt: Number(c.tong_tien_dv_no || 0),
                                        penaltyDebt: Number(c.tong_tien_phat_do_vi_pham || 0),
                                        maKeToan: currentUser.id,
                                        damages: c.damages
                                          ? c.damages.map((d: any) => ({
                                            ...d,
                                          }))
                                          : [],
                                      });
                                      setActiveModal("createCheckoutDiscrepancy");
                                    }}
                                  >
                                    Cập nhật đối soát
                                  </button>
                                )}
                                {c.trang_thai === "Khách hàng xác nhận" && (
                                  <button
                                    className="bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold hover:bg-emerald-800 rounded"
                                    onClick={() => {
                                      setSelectedItem(c);
                                      setFormData({
                                        method: "Banking",
                                        evidence:
                                          "Đã chuyển khoản hoàn cọc cho khách.",
                                      });
                                      setActiveModal("payCheckoutSettlement");
                                    }}
                                  >
                                    Xác nhận thanh toán
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 4. Báo cáo hủy lập hợp đồng (Hoàn 80% cọc) */}
                {activeTab === "huy_hop_dong" && (
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-semibold">
                        Danh sách phiếu cọc bị hủy chờ hoàn 80% cọc
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                              <th className="p-3">Mã phiếu cọc</th>
                              <th className="p-3">Khách hàng</th>
                              <th className="p-3">Số tiền cọc gốc</th>
                              <th className="p-3">
                                Tiền hoàn cọc dự kiến (80%)
                              </th>
                              <th className="p-3">Trạng thái</th>
                              <th className="p-3 text-right">Hành động</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100">
                            {deposits.filter(
                              (d) => d.trang_thai === "Hủy đặt cọc",
                            ).length === 0 ? (
                              <tr>
                                <td
                                  colSpan={6}
                                  className="p-3 text-center text-neutral-400"
                                >
                                  Không có phiếu cọc chờ hoàn cọc
                                </td>
                              </tr>
                            ) : (
                              deposits
                                .filter((d) => d.trang_thai === "Hủy đặt cọc")
                                .map((d) => (
                                  <tr
                                    key={d.ma_phieu_dc}
                                    className="cursor-pointer hover:bg-neutral-50"
                                    onClick={() => {
                                      setSelectedItem(d);
                                      setActiveModal("viewDetails");
                                    }}
                                  >
                                    <td className="p-3 font-semibold">
                                      {d.ma_phieu_dc}
                                    </td>
                                    <td className="p-3">{d.hoTen}</td>
                                    <td className="p-3">
                                      {formatCurrency(d.so_tien_coc)}
                                    </td>
                                    <td className="p-3 text-red-600 font-semibold">
                                      {formatCurrency(d.so_tien_coc * 0.8)}
                                    </td>
                                    <td className="p-3">
                                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                                        {d.trang_thai}
                                      </span>
                                    </td>
                                    <td
                                      className="p-3 text-right"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <button
                                        className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                                        onClick={() => {
                                          setSelectedItem(d);
                                          setFormData({
                                            lyDoHuy:
                                              "Khách hàng không đáp ứng điều kiện hoặc dừng thủ tục thuê",
                                            phuongThucThanhToan: "Banking",
                                            maKeToan: currentUser.id,
                                          });
                                          setActiveModal("createRefundReport");
                                        }}
                                      >
                                        Lập báo cáo hủy
                                      </button>
                                    </td>
                                  </tr>
                                ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="space-y-4 pt-6 border-t border-neutral-200">
                      <h3 className="text-xl font-semibold">
                        Lịch sử báo cáo hủy lập hợp đồng (Hoàn 80% cọc)
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                              <th className="p-3">Mã phiếu hủy</th>
                              <th className="p-3">Mã phiếu cọc</th>
                              <th className="p-3">Khách hàng</th>
                              <th className="p-3">Số tiền cọc gốc</th>
                              <th className="p-3">Số tiền hoàn lại (80%)</th>
                              <th className="p-3">Lý do hủy</th>
                              <th className="p-3">Ngày lập</th>
                              <th className="p-3">Phương thức</th>
                              <th className="p-3">Kế toán lập</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100">
                            {refundReports.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={9}
                                  className="p-3 text-center text-neutral-400"
                                >
                                  Chưa có báo cáo hủy hợp đồng nào
                                </td>
                              </tr>
                            ) : (
                              refundReports.map((r) => (
                                <tr
                                  key={r.ma_phieu_huy}
                                  className="cursor-pointer hover:bg-neutral-50"
                                  onClick={() => {
                                    setSelectedItem(r);
                                    setActiveModal("viewDetails");
                                  }}
                                >
                                  <td className="p-3 font-semibold">
                                    {r.ma_phieu_huy}
                                  </td>
                                  <td className="p-3">{r.ma_phieu_dc}</td>
                                  <td className="p-3">{r.hoTenKhachHang}</td>
                                  <td className="p-3">
                                    {formatCurrency(r.soTienCoc)}
                                  </td>
                                  <td className="p-3 text-red-600 font-semibold">
                                    {formatCurrency(r.so_tien_hoan_lai)}
                                  </td>
                                  <td className="p-3 text-neutral-600">
                                    {r.ly_do_huy}
                                  </td>
                                  <td className="p-3">{r.ngay_lap}</td>
                                  <td className="p-3">
                                    {r.phuong_thuc_thanh_toan}
                                  </td>
                                  <td className="p-3">
                                    {r.hoTenKeToan || r.ma_nv_ke_toan}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* MANAGEMENT TABS */}
            {role === "Quản lý" && (
              <>
                {/* 1. Duyệt cọc banking */}
                {activeTab === "banking" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">
                      Duyệt đặt cọc chuyển khoản (Banking)
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã phiếu cọc</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">Số tiền cọc</th>
                            <th className="p-3">Phương thức</th>
                            <th className="p-3">Minh chứng</th>
                            <th className="p-3">Trạng thái</th>
                            <th className="p-3 text-right">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {deposits.filter((d) => d.trang_thai === "Chờ duyệt")
                            .length === 0 ? (
                            <tr>
                              <td
                                colSpan={7}
                                className="p-3 text-center text-neutral-400"
                              >
                                Không có phiếu cọc chờ duyệt banking
                              </td>
                            </tr>
                          ) : (
                            deposits
                              .filter((d) => d.trang_thai === "Chờ duyệt")
                              .map((d) => (
                                <tr
                                  key={d.ma_phieu_dc}
                                  className="cursor-pointer hover:bg-neutral-50"
                                  onClick={() => {
                                    setSelectedItem(d);
                                    setActiveModal("viewDetails");
                                  }}
                                >
                                  <td className="p-3 font-semibold">
                                    {d.ma_phieu_dc}
                                  </td>
                                  <td className="p-3">{d.hoTen}</td>
                                  <td className="p-3">
                                    {formatCurrency(d.so_tien_coc)}
                                  </td>
                                  <td className="p-3">
                                    {d.phuong_thuc_thanh_toan}
                                  </td>
                                  <td className="p-3" onClick={(e) => e.stopPropagation()}>
                                    {d.anh_bill ? (
                                      <a
                                        href={d.anh_bill}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block border border-neutral-200 rounded overflow-hidden max-w-[60px] hover:opacity-80 transition shadow-sm"
                                      >
                                        <img
                                          src={d.anh_bill}
                                          alt="Bill"
                                          className="w-12 h-12 object-cover"
                                          onError={(e) => {
                                            (e.target as any).src = "https://placehold.co/48x48?text=Lỗi";
                                          }}
                                        />
                                      </a>
                                    ) : (
                                      <span className="text-xs text-neutral-400 italic">Không có</span>
                                    )}
                                  </td>
                                  <td className="p-3">
                                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                      {d.trang_thai}
                                    </span>
                                  </td>
                                  <td
                                    className="p-3 text-right flex justify-end gap-2"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      className="bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold hover:bg-emerald-800 rounded"
                                      onClick={() =>
                                        handleAction(
                                          () =>
                                            approveDepositBanking(
                                              d.ma_phieu_dc,
                                            ),
                                          "Đã duyệt giao dịch chuyển khoản đặt cọc thành công.",
                                        )
                                      }
                                    >
                                      Duyệt đặt cọc
                                    </button>
                                    <button
                                      className="bg-rose-600 text-white px-3 py-1.5 text-xs font-semibold hover:bg-rose-700 rounded"
                                      onClick={() => {
                                        const lyDo = prompt("Nhập lý do từ chối duyệt cọc:", "Minh chứng chuyển khoản không hợp lệ");
                                        if (lyDo === null) return;
                                        handleAction(
                                          () =>
                                            rejectDepositBanking(
                                              d.ma_phieu_dc,
                                              { lyDo },
                                            ),
                                          "Đã từ chối duyệt giao dịch chuyển khoản đặt cọc.",
                                        )
                                      }}
                                    >
                                      Từ chối
                                    </button>
                                  </td>
                                </tr>
                              ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 2. Biên bản bàn giao */}
                {activeTab === "bbg" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                      <h3 className="text-xl font-semibold">
                        Lập biên bản bàn giao phòng/giường
                      </h3>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã hợp đồng</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">Phòng/Giường</th>
                            <th className="p-3">Ngày bắt đầu</th>
                            <th className="p-3">Trạng thái HĐ</th>
                            <th className="p-3 text-right">Bàn giao</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {(() => {
                            const pendingHandover = contracts.filter((c) => c.trangThai === "Chờ bàn giao");
                            if (pendingHandover.length === 0) {
                              return (
                                <tr>
                                  <td
                                    colSpan={6}
                                    className="p-3 text-center text-neutral-400"
                                  >
                                    Không có hợp đồng chờ bàn giao
                                  </td>
                                </tr>
                              );
                            }
                            return pendingHandover
                              .slice((handoverPage - 1) * itemsPerPage, handoverPage * itemsPerPage)
                              .map((c) => (
                                <tr
                                  key={c.maHopDong}
                                  className="cursor-pointer hover:bg-neutral-50"
                                  onClick={() => {
                                    setSelectedItem(c);
                                    setActiveModal("viewDetails");
                                  }}
                                >
                                  <td className="p-3 font-semibold">
                                    {c.maHopDong}
                                  </td>
                                  <td className="p-3">{c.khachHang}</td>
                                  <td className="p-3">{c.phongGiuong}</td>
                                  <td className="p-3">{c.ngayBD}</td>
                                  <td className="p-3">
                                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                      {c.trangThai}
                                    </span>
                                  </td>
                                  <td
                                    className="p-3 text-right"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      className="bg-neutral-950 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                                      onClick={() => {
                                        setSelectedItem(c);
                                        setFormData({
                                          keys: 1,
                                          cards: 1,
                                          areaCondition:
                                            "Khu vực phòng sạch sẽ, ngăn nắp",
                                          assetCondition:
                                            "Đầy đủ tài sản cơ bản và thiết bị hoạt động tốt.",
                                          note: "Khách đã đồng ý và ký thỏa thuận bàn giao.",
                                          handoverDate: formatDateValue(new Date()),
                                        });
                                        setActiveModal("completeHandover");
                                      }}
                                    >
                                      Lập biên bản bàn giao
                                    </button>
                                  </td>
                                </tr>
                              ));
                          })()}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(
                      handoverPage,
                      Math.ceil(contracts.filter((c) => c.trangThai === "Chờ bàn giao").length / itemsPerPage),
                      contracts.filter((c) => c.trangThai === "Chờ bàn giao").length,
                      "hợp đồng",
                      setHandoverPage
                    )}
                  </div>
                )}

                {/* 3. Ghi nhận & Trả phòng */}
                {activeTab === "tp" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">
                      Ghi nhận hiện trạng & Thanh lý trả phòng
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã phiếu</th>
                            <th className="p-3">Hợp đồng</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">Trạng thái phiếu</th>
                            <th className="p-3 text-right">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {checkouts.length === 0 ? (
                            <tr>
                              <td
                                colSpan={5}
                                className="p-3 text-center text-neutral-400"
                              >
                                Không có dữ liệu
                              </td>
                            </tr>
                          ) : (
                            checkouts
                              .slice((checkoutPage - 1) * itemsPerPage, checkoutPage * itemsPerPage)
                              .map((c) => (
                                <tr
                                  key={c.ma_phieu_tp}
                                  className="cursor-pointer hover:bg-neutral-50"
                                  onClick={() => {
                                    setSelectedItem(c);
                                    setActiveModal("viewDetails");
                                  }}
                                >
                                  <td className="p-3 font-semibold">
                                    {c.ma_phieu_tp}
                                  </td>
                                  <td className="p-3">{c.ma_hop_dong}</td>
                                  <td className="p-3">{c.hoTen}</td>
                                  <td className="p-3">
                                    <span
                                      className={`px-2.5 py-1 text-xs font-semibold rounded-full ${c.trang_thai ===
                                        "Chờ ghi nhận tình trạng tài sản"
                                        ? "bg-neutral-200 text-neutral-800"
                                        : c.trang_thai ===
                                          "Đã ghi nhận tình trạng tài sản"
                                          ? "bg-amber-100 text-amber-800"
                                          : c.trang_thai ===
                                            "Chờ xác nhận bảng đối soát"
                                            ? "bg-blue-100 text-blue-800"
                                            : c.trang_thai ===
                                              "Khách hàng xác nhận"
                                              ? "bg-teal-100 text-teal-800"
                                              : c.trang_thai === "Đã thanh toán"
                                                ? "bg-emerald-100 text-emerald-800"
                                                : "bg-green-100 text-green-800"
                                        }`}
                                    >
                                      {c.trang_thai}
                                    </span>
                                  </td>
                                  <td
                                    className="p-3 text-right"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {c.trang_thai ===
                                      "Chờ ghi nhận tình trạng tài sản" && (
                                        <button
                                          className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                                          onClick={() => {
                                            setSelectedItem(c);
                                            setDamagesList([]);
                                            setFormData({
                                              asset: "TS001",
                                              damageText: "Mất chìa khóa phòng",
                                              costText: "80000",
                                            });
                                            setActiveModal("recordCheckoutAssets");
                                          }}
                                        >
                                          Kiểm tra tài sản
                                        </button>
                                      )}
                                    {c.trang_thai ===
                                      "Chờ xác nhận bảng đối soát" && (
                                        <button
                                          className="bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold hover:bg-emerald-800 rounded"
                                          onClick={() => {
                                            setSelectedItem(c);
                                            setActiveModal("viewDetails");
                                          }}
                                        >
                                          Xác nhận khách đồng ý đối soát
                                        </button>
                                      )}
                                    {c.trang_thai === "Đã thanh toán" && (
                                      <span className="text-xs font-semibold text-neutral-500">
                                        Chờ lập biên bản trả phòng
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(
                      checkoutPage,
                      Math.ceil(checkouts.length / itemsPerPage),
                      checkouts.length,
                      "phiếu",
                      setCheckoutPage
                    )}
                  </div>
                )}

                {/* 3b. Biên bản trả phòng */}
                {activeTab === "bb_tra_phong" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold">
                      Quản lý lập Biên bản trả phòng
                    </h3>
                    <p className="text-sm text-neutral-500">
                      Chọn các phiếu trả phòng đã thanh toán đối soát để thực hiện lập biên bản trả phòng, thu hồi chìa khóa/thẻ và giải phóng phòng/giường.
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-semibold">
                            <th className="p-3">Mã phiếu</th>
                            <th className="p-3">Hợp đồng</th>
                            <th className="p-3">Khách hàng</th>
                            <th className="p-3">Trạng thái phiếu</th>
                            <th className="p-3 text-right">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {checkouts.filter((c) => c.trang_thai === "Đã thanh toán").length === 0 ? (
                            <tr>
                              <td
                                colSpan={5}
                                className="p-3 text-center text-neutral-400"
                              >
                                Không có phiếu trả phòng cần lập biên bản (Trạng thái: Đã thanh toán)
                              </td>
                            </tr>
                          ) : (
                            checkouts
                              .filter((c) => c.trang_thai === "Đã thanh toán")
                              .slice(
                                (checkoutProtocolPage - 1) * itemsPerPage,
                                checkoutProtocolPage * itemsPerPage
                              )
                              .map((c) => (
                                <tr
                                  key={c.ma_phieu_tp}
                                  className="cursor-pointer hover:bg-neutral-50"
                                  onClick={() => {
                                    setSelectedItem(c);
                                    setActiveModal("viewDetails");
                                  }}
                                >
                                  <td className="p-3 font-semibold">
                                    {c.ma_phieu_tp}
                                  </td>
                                  <td className="p-3">{c.ma_hop_dong}</td>
                                  <td className="p-3">{c.hoTen}</td>
                                  <td className="p-3">
                                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
                                      {c.trang_thai}
                                    </span>
                                  </td>
                                  <td
                                    className="p-3 text-right"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      className="bg-neutral-900 text-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 rounded"
                                      onClick={() => {
                                        setSelectedItem(c);
                                        setFormData({
                                          soChiaKhoaThuHoi: 1,
                                          soTheThuHoi: 1,
                                        });
                                        setActiveModal("createCheckoutProtocol");
                                      }}
                                    >
                                      Lập biên bản trả phòng
                                    </button>
                                  </td>
                                </tr>
                              ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(
                      checkoutProtocolPage,
                      Math.ceil(
                        checkouts.filter((c) => c.trang_thai === "Đã thanh toán").length /
                        itemsPerPage
                      ),
                      checkouts.filter((c) => c.trang_thai === "Đã thanh toán").length,
                      "phiếu",
                      setCheckoutProtocolPage
                    )}
                  </div>
                )}

                {/* 4. Quản lý phòng/giường */}
                {activeTab === "phong" && (
                  <div className="space-y-8">
                    <div className="border-b border-neutral-200 pb-2">
                      <h3 className="text-xl font-bold">
                        Trạng thái danh mục phòng / giường
                      </h3>
                    </div>

                    <div className="space-y-6">
                      {/* Danh sách Phòng */}
                      <div className="space-y-3 bg-white border border-neutral-200 rounded-lg p-5 shadow-sm">
                        <h4 className="font-bold text-lg text-neutral-800 border-b pb-2 flex justify-between items-center">
                          <span>Danh sách Phòng</span>
                          <span className="text-sm font-normal text-neutral-500">
                            Tổng cộng: {roomsData.rooms.length} phòng
                          </span>
                        </h4>
                        <div className="divide-y divide-neutral-100 max-h-[450px] overflow-y-auto pr-1">
                          {roomsData.rooms.map((r: any) => (
                            <div
                              key={r.ma_phong}
                              className="py-3.5 flex justify-between items-center text-sm hover:bg-neutral-50/50 rounded px-3 transition"
                              onClick={() => {
                                setSelectedItem(r);
                                setActiveModal("viewDetails");
                              }}
                            >
                              <div className="flex items-center gap-6">
                                <div>
                                  <span className="font-bold text-neutral-800 text-base">
                                    Phòng {r.so_phong}
                                  </span>
                                  <span className="text-neutral-500 text-xs ml-2 bg-neutral-100 px-2 py-0.5 rounded-full font-semibold">
                                    {r.gioi_tinh_cho_phep}
                                  </span>
                                </div>
                                <span className="text-neutral-500 text-xs">
                                  Đã thuê: <span className="font-semibold text-neutral-700">{r.so_giuong_da_thue}/{r.so_giuong_toi_da}</span> giường
                                </span>
                              </div>
                              <div className="flex items-center gap-4">
                                <span
                                  className={`px-2.5 py-1 text-xs font-semibold rounded-full ${r.trang_thai === "Trống"
                                    ? "bg-neutral-100 text-neutral-700"
                                    : r.trang_thai === "Đang xử lý"
                                      ? "bg-amber-100 text-amber-800"
                                      : r.trang_thai === "Đã đặt"
                                        ? "bg-blue-100 text-blue-800"
                                        : r.trang_thai === "Có người ở"
                                          ? "bg-green-100 text-green-800"
                                          : "bg-red-100 text-red-800"
                                    }`}
                                >
                                  {r.trang_thai}
                                </span>
                                <button
                                  className={`px-3 py-1.5 text-xs font-semibold rounded transition border ${r.trang_thai === "Bảo trì"
                                    ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 hover:border-emerald-700"
                                    : "bg-blue-600 hover:bg-blue-700 text-white border-blue-600 hover:border-blue-700"
                                    }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setFormData({
                                      maPhong: r.ma_phong,
                                      sttGiuong: undefined,
                                      status: r.trang_thai === "Bảo trì" ? "Trống" : "Bảo trì",
                                      reason: r.trang_thai === "Bảo trì" ? "" : "Bảo trì phòng định kỳ",
                                      endDate: "",
                                    });
                                    setActiveModal("updateRoomMaintenance");
                                  }}
                                >
                                  Cập nhật trạng thái
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Danh sách Giường */}
                      <div className="space-y-3 bg-white border border-neutral-200 rounded-lg p-5 shadow-sm">
                        <h4 className="font-bold text-lg text-neutral-800 border-b pb-2 flex justify-between items-center">
                          <span>Danh sách Giường</span>
                          <span className="text-sm font-normal text-neutral-500">
                            Tổng cộng: {roomsData.beds.length} giường
                          </span>
                        </h4>
                        <div className="divide-y divide-neutral-100 max-h-[450px] overflow-y-auto pr-1">
                          {roomsData.beds.map((b: any) => (
                            <div
                              key={`${b.ma_phong}-${b.stt_giuong}`}
                              className="py-3.5 flex justify-between items-center text-sm hover:bg-neutral-50/50 rounded px-3 transition"
                              onClick={() => {
                                setSelectedItem(b);
                                setActiveModal("viewDetails");
                              }}
                            >
                              <div className="flex items-center gap-6">
                                <div>
                                  <span className="font-bold text-neutral-800 text-base">
                                    Mã Phòng: {b.ma_phong}
                                  </span>
                                  <span className="text-neutral-500 text-xs ml-3 bg-neutral-100 px-2 py-0.5 rounded-full font-semibold">
                                    Giường G{b.stt_giuong}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-4">
                                <span
                                  className={`px-2.5 py-1 text-xs font-semibold rounded-full ${b.trang_thai === "Trống"
                                    ? "bg-neutral-100 text-neutral-700"
                                    : b.trang_thai === "Đang xử lý"
                                      ? "bg-amber-100 text-amber-800"
                                      : b.trang_thai === "Đã đặt"
                                        ? "bg-blue-100 text-blue-800"
                                        : b.trang_thai === "Có người ở"
                                          ? "bg-green-100 text-green-800"
                                          : "bg-red-100 text-red-800"
                                    }`}
                                >
                                  {b.trang_thai}
                                </span>
                                <button
                                  className={`px-3 py-1.5 text-xs font-semibold rounded transition border ${b.trang_thai === "Bảo trì"
                                    ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 hover:border-emerald-700"
                                    : "bg-blue-600 hover:bg-blue-700 text-white border-blue-600 hover:border-blue-700"
                                    }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setFormData({
                                      maPhong: b.ma_phong,
                                      sttGiuong: b.stt_giuong,
                                      status: b.trang_thai === "Bảo trì" ? "Trống" : "Bảo trì",
                                      reason: b.trang_thai === "Bảo trì" ? "" : "Bảo trì giường định kỳ",
                                      endDate: "",
                                    });
                                    setActiveModal("updateRoomMaintenance");
                                  }}
                                >
                                  Cập nhật trạng thái
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>

      {/* ==================== MODALS ==================== */}

      {/* 1. Lập phiếu đăng ký mới */}
      {activeModal === "createRegistration" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Lập Phiếu Đăng Ký</h3>
              <button
                type="button"
                className="text-neutral-400 hover:text-neutral-600 transition cursor-pointer"
                onClick={() => setActiveModal(null)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex gap-2 items-end mb-3 border-b pb-3">
              <div className="flex-1">
                <label className="block text-xs font-bold uppercase mb-1">
                  Tìm kiếm khách hàng bằng CCCD / SĐT
                </label>
                <input
                  type="text"
                  className="w-full border p-2 text-sm"
                  value={formData.cccdSearch || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, cccdSearch: e.target.value })
                  }
                  placeholder="Nhập CCCD hoặc SĐT..."
                />
              </div>
              {formData.maKH ? (
                <button
                  type="button"
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-sm font-semibold rounded h-[38px] shrink-0"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      maKH: undefined,
                      hoTen: "",
                      email: "",
                      soDienThoai: "",
                      cccd: "",
                      cccdSearch: "",
                    });
                  }}
                >
                  Xoá tìm kiếm
                </button>
              ) : (
                <button
                  type="button"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-semibold rounded h-[38px] shrink-0"
                  onClick={async () => {
                    if (!formData.cccdSearch) {
                      alert("Vui lòng nhập CCCD hoặc SĐT để tìm kiếm.");
                      return;
                    }
                    try {
                      setLoading(true);
                      const res = await lookupCustomer(formData.cccdSearch);
                      if (res && res.customer) {
                        const cust = res.customer;
                        setFormData({
                          ...formData,
                          maKH: cust.maKh,
                          hoTen: cust.hoTen,
                          email: cust.email,
                          soDienThoai: cust.soDienThoai,
                          cccd: cust.cccd,
                          gioiTinh: cust.gioiTinh || "Nam",
                          ngaySinh: cust.ngaySinh
                            ? cust.ngaySinh.substring(0, 10)
                            : "",
                        });
                        alert(`Tìm thấy thông tin khách hàng: ${cust.hoTen}`);
                      }
                    } catch (e: any) {
                      alert(
                        e.message ||
                        "Không tìm thấy khách hàng. Hãy điền thông tin bên dưới để tạo mới.",
                      );
                    } finally {
                      setLoading(false);
                    }
                  }}
                  disabled={loading}
                >
                  Tìm kiếm
                </button>
              )}
            </div>
            <div className="grid gap-3 grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Họ tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full border p-2 text-sm"
                  value={formData.hoTen || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, hoTen: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full border p-2 text-sm"
                  value={formData.email || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Số điện thoại <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full border p-2 text-sm"
                  value={formData.soDienThoai || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setFormData({ ...formData, soDienThoai: val });
                  }}
                  maxLength={10}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  CCCD <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`w-full border p-2 text-sm ${formData.maKH ? "bg-neutral-100 cursor-not-allowed" : "bg-white"
                    }`}
                  value={formData.cccd || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setFormData({ ...formData, cccd: val });
                  }}
                  maxLength={12}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Giới tính
                </label>
                <select
                  className="w-full border p-2 text-sm"
                  value={formData.gioiTinh || "Nam"}
                  onChange={(e) =>
                    setFormData({ ...formData, gioiTinh: e.target.value })
                  }
                >
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Ngày sinh
                </label>
                <input
                  type="date"
                  className="w-full border p-2 text-sm"
                  value={formData.ngaySinh || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, ngaySinh: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Hình thức thuê <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full border p-2 text-sm"
                  value={formData.hinhThucDatPhong || "Đặt giường"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hinhThucDatPhong: e.target.value,
                    })
                  }
                >
                  <option value="Đặt giường">Đặt giường</option>
                  <option value="Đặt phòng">Đặt phòng</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Số lượng khách ở <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full border p-2 text-sm bg-white rounded"
                  placeholder="Nhập số lượng..."
                  value={formData.soLuong || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setFormData({
                      ...formData,
                      soLuong: val ? Number(val) : "",
                    });
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Mức giá mong muốn
                </label>
                <input
                  type="text"
                  className="w-full border p-2 text-sm bg-white rounded"
                  placeholder="Nhập mức giá mong muốn"
                  value={formData.mucGia || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setFormData({
                      ...formData,
                      mucGia: val ? Number(val) : "",
                    });
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Khu vực mong muốn
                </label>
                <input
                  type="text"
                  list="existing-areas"
                  className="w-full border p-2 text-sm bg-white rounded"
                  placeholder="Chọn hoặc nhập khu vực"
                  value={formData.khuVucMongMuon || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, khuVucMongMuon: e.target.value })
                  }
                />
                <datalist id="existing-areas">
                  <option value="Quận 1" />
                  <option value="Bình Thạnh" />
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Thời hạn thuê (số tháng) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full border p-2 text-sm bg-white rounded focus:outline-none"
                  value={formData.thoiGianThue || ""}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setFormData({
                      ...formData,
                      thoiGianThue: val ? Number(val) : "",
                    });
                  }}
                  placeholder="Nhập số tháng (1-12)"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Ngày dự kiến dọn vào <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  className="w-full border p-2 text-sm"
                  value={formData.ngayDuKienVaoO || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, ngayDuKienVaoO: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">
                Yêu cầu/Tiêu chí khác
              </label>
              <textarea
                className="w-full border p-2 text-sm h-16"
                value={formData.tieuChiKhac || ""}
                onChange={(e) =>
                  setFormData({ ...formData, tieuChiKhac: e.target.value })
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={() => {
                  if (!formData.hoTen || !formData.soDienThoai || !formData.cccd) {
                    alert("Vui lòng điền đầy đủ thông tin bắt buộc (Họ tên, Số điện thoại, CCCD).");
                    return;
                  }
                  const cleanPhone = String(formData.soDienThoai).replace(/\D/g, "");
                  if (cleanPhone.length !== 10) {
                    alert("Số điện thoại phải có đúng 10 chữ số.");
                    return;
                  }
                  const cleanCCCD = String(formData.cccd).replace(/\D/g, "");
                  if (cleanCCCD.length !== 12) {
                    alert("Số CCCD phải có đúng 12 chữ số.");
                    return;
                  }
                  if (!formData.thoiGianThue) {
                    alert("Vui lòng nhập thời hạn thuê.");
                    return;
                  }
                  const termMonths = Number(formData.thoiGianThue);
                  if (isNaN(termMonths) || termMonths < 1 || termMonths > 12) {
                    alert("Thời hạn thuê phải từ 1 đến 12 tháng.");
                    return;
                  }
                  if (formData.mucGia !== undefined && formData.mucGia !== null && formData.mucGia !== "") {
                    const price = Number(formData.mucGia);
                    if (isNaN(price) || price <= 100000) {
                      alert("Mức giá mong muốn phải trên 100,000đ.");
                      return;
                    }
                  }
                  if (!formData.ngayDuKienVaoO) {
                    alert("Vui lòng chọn ngày dự kiến dọn vào.");
                    return;
                  }
                  const chosenDate = new Date(formData.ngayDuKienVaoO);
                  chosenDate.setHours(0, 0, 0, 0);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  if (chosenDate.getTime() <= today.getTime()) {
                    alert("Ngày dự kiến dọn vào phải lớn hơn ngày hôm nay.");
                    return;
                  }

                  // Kiểm tra khách hàng có hợp đồng đang hoạt động trong dữ liệu có sẵn
                  const activeContract = rawContracts.find((c: any) => {
                    const ccc = String(c.cccd || "").replace(/\D/g, "");
                    const ph = String(c.soDienThoai || c.so_dien_thoai || c.phone || "").replace(/\D/g, "");
                    const status = c.trangThai || c.trang_thai || "";
                    const isOccupying = status !== "Đã thanh lý" && status !== "Hủy";
                    return isOccupying && (ccc === cleanCCCD || ph === cleanPhone);
                  });
                  if (activeContract) {
                    alert(`Khách hàng hiện đang có hợp đồng hoạt động (Mã HĐ: ${activeContract.maHopDong || activeContract.ma_hop_dong}, Trạng thái: ${activeContract.trangThai || activeContract.trang_thai}). Từ chối lập phiếu mới.`);
                    return;
                  }
                  void handleAction(
                    () => createRegistration(formData),
                    "Đã lập hồ sơ phiếu đăng ký mới.",
                  );
                }}
                disabled={actionBusy}
              >
                {actionBusy ? "Đang xử lý..." : "Xác nhận lập"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Lập lịch xem phòng mới */}
      {activeModal === "createSchedule" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Lập Lịch Hẹn Xem Phòng</h3>
              <button
                type="button"
                className="text-neutral-400 hover:text-neutral-600 transition cursor-pointer"
                onClick={() => setActiveModal(null)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-3">
              <div className="relative">
                <label className="block text-xs font-bold uppercase mb-1">
                  Chọn phiếu đăng ký
                </label>
                <input
                  type="text"
                  className="w-full border p-2 text-sm rounded bg-white focus:outline-none focus:ring-1 focus:ring-neutral-400"
                  placeholder="Nhập mã phiếu, tên khách hàng hoặc SĐT để tìm..."
                  value={regSearchQuery}
                  onFocus={() => setShowRegDropdown(true)}
                  onBlur={() => {
                    setTimeout(() => {
                      setShowRegDropdown(false);
                    }, 200);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRegSearchQuery(val);
                    setShowRegDropdown(true);

                    if (!val) {
                      setFormData({
                        ...formData,
                        maPhieuDk: "",
                        selectedItems: [],
                        roomIds: [],
                        roomsInput: "",
                      });
                    }
                  }}
                />

                {showRegDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-neutral-300 rounded shadow-lg max-h-60 overflow-y-auto">
                    {(() => {
                      const filteredRegs = registrations
                        .filter((r) => r.trang_thai === "Chờ xử lý")
                        .filter((r) => {
                          const q = regSearchQuery.toLowerCase().trim();
                          if (!q) return true;
                          return (
                            String(r.ma_phieu_dk).toLowerCase().includes(q) ||
                            String(r.hoTen).toLowerCase().includes(q) ||
                            String(r.soDienThoai || r.so_dien_thoai || "").toLowerCase().includes(q)
                          );
                        });

                      if (filteredRegs.length === 0) {
                        return (
                          <div className="p-2.5 text-xs text-neutral-400 text-center">
                            Không tìm thấy phiếu đăng ký nào
                          </div>
                        );
                      }

                      return filteredRegs.map((r) => (
                        <div
                          key={r.ma_phieu_dk}
                          className="p-2.5 text-sm hover:bg-neutral-50 cursor-pointer border-b last:border-0 border-neutral-100 flex justify-between items-center"
                          onMouseDown={() => {
                            setRegSearchQuery(`${r.ma_phieu_dk} - ${r.hoTen} (${r.hinh_thuc_dat_phong})`);
                            setShowRegDropdown(false);
                            setFormData({
                              ...formData,
                              maPhieuDk: r.ma_phieu_dk,
                              filterType: r.hinh_thuc_dat_phong || "Đặt giường",
                              filterGender: r.gioi_tinh || "Tất cả",
                              filterBranch: "Tất cả",
                              selectedItems: [],
                              roomIds: [],
                              roomsInput: "",
                            });
                          }}
                        >
                          <div>
                            <span className="font-semibold text-neutral-800">{r.ma_phieu_dk}</span>
                            <span className="text-neutral-500 mx-1">-</span>
                            <span className="text-neutral-700">{r.hoTen}</span>
                            <span className="text-neutral-400 text-xs ml-2">({r.soDienThoai || r.so_dien_thoai})</span>
                          </div>
                          <span className="text-xs px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded font-medium">
                            {r.hinh_thuc_dat_phong}
                          </span>
                        </div>
                      ));
                    })()}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Ngày giờ hẹn
                </label>
                <input
                  type="datetime-local"
                  className="w-full border p-2 text-sm"
                  value={formData.ngayHen || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, ngayHen: e.target.value })
                  }
                />
              </div>

              <div className="border p-3 rounded bg-neutral-50 space-y-2">
                <label className="block text-xs font-bold uppercase text-neutral-700">
                  Bộ lọc phòng/giường
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-neutral-500 uppercase mb-0.5">
                      Hình thức
                    </label>
                    <select
                      className="w-full border p-1 text-xs bg-white rounded"
                      value={formData.filterType || "Đặt giường"}
                      onChange={(e) =>
                        setFormData({ ...formData, filterType: e.target.value })
                      }
                    >
                      <option value="Đặt giường">Giường ghép</option>
                      <option value="Đặt phòng">Nguyên phòng</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 uppercase mb-0.5">
                      Giới tính phòng
                    </label>
                    <select
                      className="w-full border p-1 text-xs bg-white rounded"
                      value={formData.filterGender || "Tất cả"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          filterGender: e.target.value,
                        })
                      }
                    >
                      <option value="Tất cả">Tất cả</option>
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-500 uppercase mb-0.5">
                      Chi nhánh
                    </label>
                    <select
                      className="w-full border p-1 text-xs bg-white rounded"
                      value={formData.filterBranch || "Tất cả"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          filterBranch: e.target.value,
                        })
                      }
                    >
                      <option value="Tất cả">Tất cả</option>
                      {uniqueBranches.map((br) => (
                        <option key={br.ma_cn} value={br.ma_cn}>
                          {br.ten_cn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Danh sách phòng/giường phù hợp
                </label>
                <div className="mb-2">
                  <input
                    type="text"
                    className="w-full border p-1.5 text-xs bg-white rounded"
                    placeholder="Tìm nhanh số phòng (e.g. 101), mã phòng (e.g. PH_001), số giường hoặc mã giường (e.g. PH_001-1)..."
                    value={formData.searchQuery || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, searchQuery: e.target.value })
                    }
                  />
                </div>
                <div className="h-40 overflow-y-auto border p-2 rounded bg-white space-y-1">
                  {formData.filterType === "Đặt phòng" ? (
                    filteredRoomsForSchedule.length === 0 ? (
                      <p className="text-xs text-neutral-400 text-center py-4">
                        Không có phòng phù hợp
                      </p>
                    ) : (
                      filteredRoomsForSchedule.map((room: any) => {
                        const isSelected = (
                          formData.selectedItems || []
                        ).includes(room.ma_phong);
                        return (
                          <label
                            key={room.ma_phong}
                            className="flex items-center gap-2 p-1.5 hover:bg-neutral-50 rounded text-xs cursor-pointer border-b last:border-0 border-neutral-100"
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() =>
                                toggleItemSelection(room.ma_phong)
                              }
                            />
                            <span className="flex-1">
                              Phòng <strong>{room.so_phong}</strong> (
                              {room.ma_phong})
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 text-neutral-600 rounded">
                              {room.gioi_tinh_cho_phep}
                            </span>
                            <span className="font-semibold text-neutral-800">
                              {Number(
                                room.gia_thue_nguyen_phong || 0,
                              ).toLocaleString()}
                              đ
                            </span>
                          </label>
                        );
                      })
                    )
                  ) : filteredBedsForSchedule.length === 0 ? (
                    <p className="text-xs text-neutral-400 text-center py-4">
                      Không có giường phù hợp
                    </p>
                  ) : (
                    filteredBedsForSchedule.map((bed: any) => {
                      const room = (rawRoomsData.rooms || []).find(
                        (r: any) => r.ma_phong === bed.ma_phong,
                      );
                      const bedKey = `${bed.ma_phong}-${bed.stt_giuong}`;
                      const isSelected = (
                        formData.selectedItems || []
                      ).includes(bedKey);
                      return (
                        <label
                          key={bedKey}
                          className="flex items-center gap-2 p-1.5 hover:bg-neutral-50 rounded text-xs cursor-pointer border-b last:border-0 border-neutral-100"
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleItemSelection(bedKey)}
                          />
                          <span className="flex-1">
                            Giường G{bed.stt_giuong} (Mã: <strong>{bedKey}</strong>) (Phòng{" "}
                            <strong>{room?.so_phong || bed.ma_phong}</strong>)
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 text-neutral-600 rounded">
                            {room?.gioi_tinh_cho_phep || "Chưa rõ"}
                          </span>
                          <span className="font-semibold text-neutral-800">
                            {Number(bed.gia_thue_giuong || 0).toLocaleString()}đ
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Các phòng/giường sẽ xem đã chọn
                </label>
                <div className="w-full border p-2 text-sm bg-neutral-50 rounded min-h-[42px] flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto">
                  {(!formData.selectedItems || formData.selectedItems.length === 0) ? (
                    <span className="text-neutral-400 text-xs py-1">Chưa chọn phòng/giường nào...</span>
                  ) : (
                    formData.selectedItems.map((item: string) => {
                      const displayLabel = item.includes("-")
                        ? `Giường G${item.split("-")[1]} (Phòng ${item.split("-")[0]})`
                        : `Phòng ${item}`;
                      return (
                        <span key={item} className="inline-flex items-center bg-[#172018] text-white px-2.5 py-0.5 text-[11px] font-medium rounded">
                          {displayLabel}
                          <button
                            type="button"
                            className="ml-1.5 text-neutral-400 hover:text-white font-bold text-xs"
                            onClick={() => toggleItemSelection(item)}
                          >
                            ×
                          </button>
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={() => {
                  if (!formData.maPhieuDk) {
                    alert("Vui lòng chọn phiếu đăng ký.");
                    return;
                  }
                  if (!formData.ngayHen) {
                    alert("Vui lòng nhập ngày giờ hẹn xem phòng.");
                    return;
                  }
                  const chosenDt = new Date(formData.ngayHen);
                  const now = new Date();
                  if (chosenDt.getTime() <= now.getTime()) {
                    alert("Ngày giờ hẹn phải lớn hơn thời gian hiện tại.");
                    return;
                  }
                  
                  const reg = registrations.find((r: any) => r.ma_phieu_dk === formData.maPhieuDk);
                  if (reg && (reg.ngay_du_kien_vao_o || reg.ngayDuKienVaoO)) {
                    const vaoODate = new Date(reg.ngay_du_kien_vao_o || reg.ngayDuKienVaoO);
                    if (chosenDt.getTime() >= vaoODate.getTime()) {
                      alert(`Ngày giờ hẹn phải trước Ngày dự kiến vào ở (${format(vaoODate, "dd/MM/yyyy")}).`);
                      return;
                    }
                  }

                  if (!formData.selectedItems || formData.selectedItems.length === 0) {
                    alert("Vui lòng chọn ít nhất một phòng hoặc giường hẹn xem.");
                    return;
                  }
                  void handleAction(
                    () => createSchedule(formData),
                    "Đã đặt lịch hẹn xem phòng thành công.",
                  );
                }}
                disabled={actionBusy}
              >
                {actionBusy ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Cập nhật kết quả xem phòng */}
      {activeModal === "updateScheduleStatus" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-bold">Cập Nhật Kết Quả Xem Phòng</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Kết quả
                </label>
                <select
                  className="w-full border p-2 text-sm bg-white"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  <option value="Thành công">Thành công</option>
                  <option value="Đã xem">Đã xem</option>
                  <option value="Hủy">Hủy</option>
                </select>
              </div>

              {formData.status === "Thành công" && (
                <>
                  <div className="border p-3 rounded bg-neutral-50 space-y-2">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">
                        Hình thức chốt
                      </label>
                      <select
                        className="w-full border p-2 text-sm bg-white rounded"
                        value={formData.type || "Đặt giường"}
                        onChange={(e) =>
                          setFormData({ ...formData, type: e.target.value })
                        }
                      >
                        <option value="Đặt giường">Giường ghép</option>
                        <option value="Đặt phòng">Nguyên phòng</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Danh sách phòng/giường hẹn xem
                    </label>
                    <div className="h-40 overflow-y-auto border p-2 rounded bg-white space-y-1">
                      {formData.type === "Đặt phòng" ? (
                        scheduledRooms.length === 0 ? (
                          <p className="text-xs text-neutral-400 text-center py-4">
                            Không có phòng nào trong lịch hẹn
                          </p>
                        ) : (
                          scheduledRooms.map((room: any) => {
                            const isSelected = (
                              formData.selectionIds || []
                            ).includes(room.ma_phong);
                            return (
                              <label
                                key={room.ma_phong}
                                className="flex items-center gap-2 p-1.5 hover:bg-neutral-50 rounded text-xs cursor-pointer border-b last:border-0 border-neutral-100"
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() =>
                                    toggleSelectionIds(room.ma_phong)
                                  }
                                />
                                <span className="flex-1">
                                  Phòng <strong>{room.so_phong}</strong> (
                                  {room.ma_phong})
                                </span>
                                <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 text-neutral-600 rounded">
                                  {room.gioi_tinh_cho_phep}
                                </span>
                                <span className="font-semibold text-neutral-800">
                                  {Number(
                                    room.gia_thue_nguyen_phong || 0,
                                  ).toLocaleString()}
                                  đ
                                </span>
                              </label>
                            );
                          })
                        )
                      ) : scheduledBeds.length === 0 ? (
                        <p className="text-xs text-neutral-400 text-center py-4">
                          Không có giường nào trong lịch hẹn
                        </p>
                      ) : (
                        scheduledBeds.map((bed: any) => {
                          const room = (rawRoomsData.rooms || []).find(
                            (r: any) => r.ma_phong === bed.ma_phong,
                          );
                          const bedKey = `${bed.ma_phong}-${bed.stt_giuong}`;
                          const isSelected = (
                            formData.selectionIds || []
                          ).includes(bedKey);
                          return (
                            <label
                              key={bedKey}
                              className="flex items-center gap-2 p-1.5 hover:bg-neutral-50 rounded text-xs cursor-pointer border-b last:border-0 border-neutral-100"
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectionIds(bedKey)}
                              />
                              <span className="flex-grow">
                                Giường G{bed.stt_giuong} (Phòng{" "}
                                <strong>
                                  {room?.so_phong || bed.ma_phong}
                                </strong>
                                )
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 text-neutral-600 rounded">
                                {room?.gioi_tinh_cho_phep || "Chưa rõ"}
                              </span>
                              <span className="font-semibold text-neutral-800">
                                {Number(
                                  bed.gia_thue_giuong || 0,
                                ).toLocaleString()}
                                đ
                              </span>
                            </label>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Phòng/giường chốt đã chọn
                    </label>
                    <div className="w-full border p-2 text-sm bg-neutral-50 rounded min-h-[42px] flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto">
                      {(!formData.selectionIds || formData.selectionIds.length === 0) ? (
                        <span className="text-neutral-400 text-xs py-1">Chưa chốt phòng/giường nào...</span>
                      ) : (
                        formData.selectionIds.map((item: string) => {
                          const displayLabel = item.includes("-")
                            ? `Giường G${item.split("-")[1]} (Phòng ${item.split("-")[0]})`
                            : `Phòng ${item}`;
                          return (
                            <span key={item} className="inline-flex items-center bg-[#172018] text-white px-2.5 py-0.5 text-[11px] font-medium rounded">
                              {displayLabel}
                              <button
                                type="button"
                                className="ml-1.5 text-neutral-400 hover:text-white font-bold text-xs"
                                onClick={() => toggleSelectionIds(item)}
                              >
                                ×
                              </button>
                            </span>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}

              {formData.status === "Hủy" && (
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Lý do
                  </label>
                  <textarea
                    className="w-full border p-2 text-sm h-20"
                    value={formData.resultText || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, resultText: e.target.value })
                    }
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={() => {
                  if (formData.status === "Thành công" && (!formData.selectionIds || formData.selectionIds.length === 0)) {
                    alert("Vui lòng chọn ít nhất 1 phòng/giường.");
                    return;
                  }
                  handleAction(
                    () => updateScheduleStatus(selectedItem.ma_lich, formData),
                    "Đã cập nhật tình trạng lịch xem phòng.",
                  );
                }}
                disabled={actionBusy}
              >
                Cập nhật kết quả
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3.1. Cập nhật kết quả phiếu đăng ký */}
      {activeModal === "updateRegistrationStatus" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-bold">
              Cập Nhật Trạng Thái Phiếu Đăng Ký
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Kết quả xử lý
                </label>
                <select
                  className="w-full border p-2 text-sm bg-white rounded"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  <option value="Hủy">Hủy phiếu</option>
                </select>
              </div>

              {formData.status === "Hoàn tất" && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Hình thức thuê chốt
                    </label>
                    <select
                      className="w-full border p-2 text-sm bg-white rounded"
                      value={formData.type || "Đặt giường"}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                    >
                      <option value="Đặt giường">Đặt giường</option>
                      <option value="Đặt phòng">Đặt phòng</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Mã phòng/giường chốt (phân cách bằng dấu phẩy)
                    </label>
                    <input
                      type="text"
                      className="w-full border p-2 text-sm rounded bg-white"
                      placeholder={
                        formData.type === "Đặt phòng"
                          ? "ví dụ: P203"
                          : "ví dụ: P203-2"
                      }
                      value={formData.selectionInput || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({
                          ...formData,
                          selectionInput: val,
                          selectionIds: val
                            .split(",")
                            .map((x) => x.trim())
                            .filter(Boolean),
                        });
                      }}
                    />
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={() =>
                  handleAction(
                    () =>
                      updateRegistrationStatus(
                        selectedItem.ma_phieu_dk,
                        formData,
                      ),
                    "Đã cập nhật trạng thái phiếu đăng ký.",
                  )
                }
                disabled={actionBusy}
              >
                Cập nhật
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Lập phiếu đặt cọc mới */}
      {activeModal === "createDeposit" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-4xl bg-white border border-neutral-300 rounded shadow-lg overflow-hidden">
            <div className="bg-[#F9FAFB] border-b border-neutral-300 px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-neutral-900">Lập Phiếu Đặt Cọc</h3>
              <button onClick={() => setActiveModal(null)} className="text-neutral-400 hover:text-neutral-700 text-2xl font-bold leading-none">×</button>
            </div>

            <div className="p-6 space-y-6">
              {/* Top Row: CCCD Input lookup */}
              <div className="bg-neutral-50 p-4 border border-neutral-200 rounded flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-xs font-bold uppercase mb-1 text-neutral-700 font-semibold">Nhập CCCD / SĐT / Mã phiếu đăng ký để tìm kiếm</label>
                  <input
                    type="text"
                    className="w-full border border-neutral-300 p-2 text-sm bg-white focus:outline-none rounded-sm"
                    value={formData.cccd || ""}
                    onChange={(e) => {
                      setFormData({ ...formData, cccd: e.target.value });
                    }}
                    maxLength={30}
                    placeholder="Nhập số CCCD, SĐT hoặc Mã phiếu đăng ký..."
                  />
                </div>
                <button
                  type="button"
                  className="bg-[#DAE8FC] text-black border border-black font-bold px-6 py-2 text-sm hover:bg-blue-100 transition h-[38px] rounded-sm"
                  onClick={async () => {
                    if (!formData.cccd) {
                      alert("Vui lòng nhập CCCD, SĐT hoặc Mã phiếu đăng ký để tìm kiếm.");
                      return;
                    }
                    const rawInput = String(formData.cccd).trim();
                    const isPDK = /^pdk/i.test(rawInput);
                    if (!isPDK) {
                      const searchVal = rawInput.replace(/\D/g, "");
                      if (searchVal.length !== 10 && searchVal.length !== 12) {
                        alert("Vui lòng nhập số điện thoại đúng 10 chữ số, CCCD đúng 12 chữ số, hoặc Mã phiếu đăng ký bắt đầu bằng 'PDK'.");
                        return;
                      }
                    }
                    try {
                      setLookupLoading(true);
                      const res = await lookupCustomer(formData.cccd);
                      if (res && res.customer) {
                        const cust = res.customer;

                        // Kiểm tra xem khách hàng có hợp đồng đang hoạt động không
                        const activeContract = res.contracts && res.contracts.find(
                          (c: any) => c.trangThai !== "Đã thanh lý" && c.trangThai !== "Hủy"
                        );
                        if (activeContract) {
                          alert(`Khách hàng ${cust.hoTen} hiện đang có hợp đồng hoạt động (Mã HĐ: ${activeContract.maHopDong}, Trạng thái: ${activeContract.trangThai}). Từ chối lập phiếu mới.`);
                          setLookupLoading(false);
                          return;
                        }

                        const activeReg = res.registrations && res.registrations.find((r: any) => r.trangThai === "Đang đặt cọc" || r.trangThai === "Chờ xử lý" || r.trangThai === "Hoàn tất");
                        const autoIds = res.viewedItems || [];
                        const isBedType = autoIds.length > 0 && autoIds[0].includes("-");

                        if (!activeReg || activeReg.trangThai !== "Đang đặt cọc") {
                          const statusText = activeReg
                            ? (activeReg.trangThai === "Chờ xử lý" ? "chưa xem phòng thành công (Chờ xử lý)" : `đã hoàn tất hoặc ở trạng thái khác (${activeReg.trangThai})`)
                            : "không tìm thấy phiếu đăng ký hoạt động";
                          alert(`Khách hàng ${cust.hoTen} ${statusText}. Yêu cầu phiếu đăng ký phải ở trạng thái "Đang đặt cọc" (đã xem phòng thành công) để lập phiếu cọc.`);
                          setLookupLoading(false);
                          return;
                        }
                         setFormData({
                          ...formData,
                          maKH: cust.maKh,
                          hoTen: cust.hoTen,
                          email: cust.email,
                          soDienThoai: cust.soDienThoai,
                          cccd: cust.cccd,
                          gioiTinh: cust.gioiTinh || "Nam",
                          ngaySinh: cust.ngaySinh ? cust.ngaySinh.substring(0, 10) : "",
                          maPhieuDK: activeReg ? (activeReg.maPhieuDk) : "",
                          type: isBedType ? "Đặt giường" : "Phong",
                          selectionIds: autoIds,
                          selectionInput: autoIds.join(", "),
                          schedules: res.schedules || [], // Save schedules
                        });
                        alert(`Tìm thấy thông tin khách hàng: ${cust.hoTen}`);
                      }
                    } catch (e: any) {
                      alert(
                        e.message ||
                        "Không tìm thấy khách hàng. Vui lòng điền thông tin chi tiết bên dưới.",
                      );
                    } finally {
                      setLookupLoading(false);
                    }
                  }}
                  disabled={lookupLoading}
                >
                  Tìm kiếm
                </button>
              </div>

              {/* Grid 2 Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">

                {/* Left Column */}
                <div className="space-y-4">
                  {/* Mã Phiếu Đặt Cọc */}
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Mã Phiếu Đặt Cọc (MaPhieuDC)</label>
                    <input
                      type="text"
                      className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm"
                      value="PDC007 (Tự động phát sinh)"
                      disabled
                    />
                  </div>

                  {/* Số CCCD Khách Hàng */}
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Số CCCD Khách Hàng (CCCD)</label>
                    <input
                      type="text"
                      className={`w-full border border-neutral-300 p-2 text-sm rounded-sm focus:outline-none ${formData.maKH ? "bg-neutral-100 cursor-not-allowed" : "bg-white"
                        }`}
                      value={formData.cccd || ""}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        setFormData({ ...formData, cccd: val });
                      }}
                      maxLength={12}
                      placeholder="Nhập CCCD..."
                      readOnly={!!formData.maKH}
                    />
                  </div>

                  {/* Customer personal details (displayed when CCCD is entered or filled) */}
                  <div className="border border-neutral-200 bg-neutral-50/50 p-3 rounded space-y-2">
                    <p className="text-xs font-bold text-neutral-500 uppercase">Thông tin khách hàng</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <label className="block font-bold text-neutral-600 mb-0.5">Họ tên</label>
                        <input
                          type="text"
                          className="w-full border border-neutral-300 p-1.5 bg-neutral-100 cursor-not-allowed rounded-sm focus:outline-none text-neutral-500"
                          value={formData.hoTen || ""}
                          readOnly={true}
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-neutral-600 mb-0.5">Số điện thoại</label>
                        <input
                          type="text"
                          className="w-full border border-neutral-300 p-1.5 bg-neutral-100 cursor-not-allowed rounded-sm focus:outline-none text-neutral-500"
                          value={formData.soDienThoai || ""}
                          readOnly={true}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Rental Type */}
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Hình thức thuê</label>
                    <select
                      className="w-full border border-neutral-300 p-2 text-sm bg-white rounded-sm focus:outline-none cursor-pointer"
                      value={formData.type || "Đặt giường"}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value, selectionIds: [], selectionInput: "" })}
                    >
                      <option value="Đặt giường">Đặt giường (Thuê giường lẻ)</option>
                      <option value="Phong">Đặt phòng (Thuê nguyên căn phòng)</option>
                    </select>
                  </div>

                  {/* Searchable Combobox for Room/Bed */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase text-neutral-700">Phòng / Giường Cọc</label>

                    {/* Selected items tags */}
                    {formData.selectionIds && formData.selectionIds.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 p-2 border border-dashed border-neutral-300 bg-neutral-50 rounded-sm">
                        {formData.selectionIds.map((id: string) => {
                          let label = id;
                          if (id.includes("-")) {
                            const [maPhong, sttGiuong] = id.split("-");
                            const room = (rawRoomsData.rooms || []).find((r: any) => r.ma_phong === maPhong);
                            label = `Giường G${sttGiuong} (${room?.so_phong || maPhong})`;
                          } else {
                            const room = (rawRoomsData.rooms || []).find((r: any) => r.ma_phong === id);
                            label = `Phòng ${room?.so_phong || id}`;
                          }
                          return (
                            <span key={id} className="inline-flex items-center gap-1 bg-[#DAE8FC] text-black font-semibold px-2 py-1 rounded text-xs select-none">
                              {label}
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = (formData.selectionIds || []).filter((x: string) => x !== id);
                                  setFormData({
                                    ...formData,
                                    selectionIds: updated,
                                    selectionInput: updated.join(", ")
                                  });
                                }}
                                className="text-neutral-500 hover:text-black font-bold text-sm leading-none ml-1 cursor-pointer"
                              >
                                ×
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Autocomplete Input */}
                    <div className="relative">
                      <input
                        type="text"
                        placeholder={
                          formData.type === "Phong"
                            ? "Tìm phòng (Số phòng e.g. 101, Mã phòng e.g. PH_001)..."
                            : "Tìm giường (Số phòng, Số giường, Mã giường e.g. PH_001-1)..."
                        }
                        value={depositSelectionSearch}
                        onChange={(e) => setDepositSelectionSearch(e.target.value)}
                        className="w-full border border-neutral-300 p-2 text-sm rounded bg-white focus:border-neutral-500 focus:outline-none"
                      />

                      {/* Suggestions Dropdown */}
                      {depositSelectionSearch.trim() && (
                        <div className="absolute z-10 w-full mt-1 max-h-48 overflow-y-auto bg-white border border-neutral-300 rounded shadow-lg divide-y divide-neutral-100 text-xs">
                          {(() => {
                            const query = depositSelectionSearch.toLowerCase().trim();

                            if (formData.type === "Phong") {
                              const matchedRooms = (rawRoomsData.rooms || []).filter((room: any) => {
                                if (room.trang_thai === "Bảo trì" || room.trang_thai === "Có người ở") return false;

                                const matchNo = room.so_phong ? room.so_phong.toLowerCase().includes(query) : false;
                                const matchId = room.ma_phong ? room.ma_phong.toLowerCase().includes(query) : false;

                                if (formData.selectionIds && formData.selectionIds.includes(room.ma_phong)) return false;
                                return matchNo || matchId;
                              });

                              if (matchedRooms.length === 0) {
                                return <div className="p-2 text-neutral-400 text-center">Không tìm thấy phòng khả dụng</div>;
                              }

                              return matchedRooms.map((room: any) => (
                                <button
                                  key={room.ma_phong}
                                  type="button"
                                  onClick={() => {
                                    const current = formData.selectionIds || [];
                                    const updated = [...current, room.ma_phong];
                                    setFormData({
                                      ...formData,
                                      selectionIds: updated,
                                      selectionInput: updated.join(", ")
                                    });
                                    setDepositSelectionSearch("");
                                  }}
                                  className="w-full text-left p-2.5 hover:bg-neutral-50 flex justify-between items-center"
                                >
                                  <span>Phòng <strong>{room.so_phong}</strong> ({room.ma_phong})</span>
                                  <span className="text-neutral-500 text-[10px]">{room.trang_thai} - {room.gioi_tinh_cho_phep === "Nam" ? "Nam" : "Nữ"}</span>
                                </button>
                              ));
                            } else {
                              const matchedBeds = (rawRoomsData.beds || []).filter((bed: any) => {
                                if (bed.trang_thai === "Bảo trì" || bed.trang_thai === "Có người ở" || bed.trang_thai === "Đã đặt") return false;

                                const room = (rawRoomsData.rooms || []).find((r: any) => r.ma_phong === bed.ma_phong);
                                if (!room || room.trang_thai === "Bảo trì") return false;

                                const bedKey = `${bed.ma_phong}-${bed.stt_giuong}`;
                                if (formData.selectionIds && formData.selectionIds.includes(bedKey)) return false;

                                const matchBedKey = bedKey.toLowerCase().includes(query);
                                const matchBedNo = `g${bed.stt_giuong}`.includes(query);
                                const matchRoomNo = room.so_phong ? room.so_phong.toLowerCase().includes(query) : false;
                                const matchRoomId = room.ma_phong ? room.ma_phong.toLowerCase().includes(query) : false;
                                return matchBedKey || matchBedNo || matchRoomNo || matchRoomId;
                              });

                              if (matchedBeds.length === 0) {
                                return <div className="p-2 text-neutral-400 text-center">Không tìm thấy giường khả dụng</div>;
                              }

                              return matchedBeds.map((bed: any) => {
                                const room = (rawRoomsData.rooms || []).find((r: any) => r.ma_phong === bed.ma_phong);
                                const bedKey = `${bed.ma_phong}-${bed.stt_giuong}`;
                                return (
                                  <button
                                    key={bedKey}
                                    type="button"
                                    onClick={() => {
                                      const current = formData.selectionIds || [];
                                      const updated = [...current, bedKey];
                                      setFormData({
                                        ...formData,
                                        selectionIds: updated,
                                        selectionInput: updated.join(", ")
                                      });
                                      setDepositSelectionSearch("");
                                    }}
                                    className="w-full text-left p-2.5 hover:bg-neutral-50 flex justify-between items-center"
                                  >
                                    <span>Giường <strong>G{bed.stt_giuong}</strong> (Mã: <strong>{bedKey}</strong>) - Phòng {room?.so_phong || bed.ma_phong}</span>
                                    <span className="text-neutral-500 text-[10px]">{formatCurrency(bed.gia_thue_giuong)}</span>
                                  </button>
                                );
                              });
                            }
                          })()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Hạn Thanh Toán */}
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Hạn Thanh Toán (HanThanhToan)</label>
                    <input
                      type="text"
                      className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm font-semibold text-neutral-700"
                      value={formData.hanThanhToanDisplay || ""}
                      readOnly
                      disabled
                    />
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* NV Sale phụ trách */}
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">NV Sale phụ trách (MaNV_Sale)</label>
                    <input
                      type="text"
                      className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm"
                      value={`${currentUser.id || "NV02"} (${currentUser.name || "Nhân viên Sale demo"})`}
                      disabled
                    />
                  </div>

                  {/* Mã Phiếu Đăng Ký */}
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Mã Phiếu Đăng Ký (MaPhieuDK)</label>
                    <input
                      type="text"
                      className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm"
                      placeholder="Tự động điền sau khi tìm kiếm..."
                      value={formData.maPhieuDK || ""}
                      readOnly
                    />
                  </div>

                  {/* Contact details */}
                  <div className="border border-neutral-200 bg-neutral-50/50 p-3 rounded space-y-2">
                    <p className="text-xs font-bold text-neutral-500 uppercase">Email & Ngày sinh</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <label className="block font-bold text-neutral-600 mb-0.5">Email</label>
                        <input
                          type="email"
                          className="w-full border border-neutral-300 p-1.5 bg-neutral-100 cursor-not-allowed rounded-sm focus:outline-none text-neutral-500"
                          value={formData.email || ""}
                          readOnly={true}
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-neutral-600 mb-0.5">Ngày sinh</label>
                        <input
                          type="date"
                          className="w-full border border-neutral-300 p-1.5 bg-neutral-100 cursor-not-allowed rounded-sm focus:outline-none text-neutral-500"
                          value={formData.ngaySinh || ""}
                          readOnly={true}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Ngày Nhận Phòng Dự Kiến */}
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Ngày Nhận Phòng Dự Kiến (NgayNhanPhong)</label>
                    <input
                      type="date"
                      className="w-full border border-neutral-300 p-2 text-sm bg-white rounded-sm focus:outline-none"
                      value={formData.ngayNhanPhong || ""}
                      onChange={(e) => setFormData({ ...formData, ngayNhanPhong: e.target.value })}
                      min={(() => {
                        if (!formData.hanThanhToan) return new Date().toISOString().slice(0, 10);
                        try {
                          const date = new Date(formData.hanThanhToan);
                          date.setDate(date.getDate() + 1);
                          return date.toISOString().slice(0, 10);
                        } catch {
                          return new Date().toISOString().slice(0, 10);
                        }
                      })()}
                    />
                  </div>

                  {/* NV Kế Toán Nhận Duyệt */}
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">NV Kế Toán Nhận Duyệt (MaNV_KeToan)</label>
                    <select
                      className="w-full border border-neutral-300 p-2 text-sm bg-white focus:outline-none cursor-pointer rounded-sm"
                      value={formData.maKeToan || ""}
                      onChange={(e) => setFormData({ ...formData, maKeToan: e.target.value })}
                    >
                      <option value="">Chọn từ danh sách</option>
                      {rawUsers.filter((u: any) => u.loai_nd === "accounting" || u.loai_nd === "Kế toán" || u.loai_nd === "ke_toan" || u.ma_nd?.startsWith("NVKT")).map((acc: any) => (
                        <option key={acc.ma_nd} value={acc.ma_nd}>{acc.ho_ten} ({acc.ma_nd})</option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>
            </div>

            {/* Footer Buttons */}
            <div className="bg-[#F9FAFB] border-t border-neutral-300 px-6 py-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="bg-[#F3F4F6] text-black font-semibold border border-neutral-300 px-5 py-2 text-sm hover:bg-neutral-200 transition rounded-sm"
              >
                Hủy Bỏ / Quay Lại
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!formData.maPhieuDK) {
                    alert("Vui lòng thực hiện tìm kiếm khách hàng ở trên bằng CCCD hoặc Số điện thoại để tự động điền và liên kết Mã phiếu đăng ký.");
                    return;
                  }
                  if (!formData.hoTen || !formData.soDienThoai || !formData.cccd) {
                    alert("Vui lòng nhập đầy đủ thông tin khách hàng (Họ tên, SĐT, CCCD).");
                    return;
                  }
                  const cleanPhone = String(formData.soDienThoai).replace(/\D/g, "");
                  if (cleanPhone.length !== 10) {
                    alert("Số điện thoại phải có đúng 10 chữ số.");
                    return;
                  }
                  const cleanCCCD = String(formData.cccd).replace(/\D/g, "");
                  if (cleanCCCD.length !== 12) {
                    alert("Số CCCD phải có đúng 12 chữ số.");
                    return;
                  }

                  // Kiểm tra khách hàng có hợp đồng đang hoạt động trong dữ liệu có sẵn
                  const activeContract = rawContracts.find((c: any) => {
                    const ccc = String(c.cccd || "").replace(/\D/g, "");
                    const ph = String(c.soDienThoai || c.so_dien_thoai || c.phone || "").replace(/\D/g, "");
                    const status = c.trangThai || c.trang_thai || "";
                    const isOccupying = status !== "Đã thanh lý" && status !== "Hủy";
                    return isOccupying && (ccc === cleanCCCD || ph === cleanPhone);
                  });
                  if (activeContract) {
                    alert(`Khách hàng hiện đang có hợp đồng hoạt động (Mã HĐ: ${activeContract.maHopDong || activeContract.ma_hop_dong}, Trạng thái: ${activeContract.trangThai || activeContract.trang_thai}). Từ chối lập phiếu mới.`);
                    return;
                  }
                  if (!formData.selectionIds || formData.selectionIds.length === 0) {
                    alert("Vui lòng chọn phòng/giường để đặt cọc.");
                    return;
                  }
                  if (!formData.hanThanhToan) {
                    alert("Vui lòng chọn hạn thanh toán.");
                    return;
                  }
                  if (!formData.ngayNhanPhong) {
                    alert("Vui lòng chọn ngày nhận phòng dự kiến.");
                    return;
                  }

                  const todayStr = new Date().toISOString().slice(0, 10);
                  if (formData.hanThanhToan < todayStr) {
                    alert("Hạn thanh toán không được ở trong quá khứ.");
                    return;
                  }
                  if (formData.ngayNhanPhong < todayStr) {
                    alert("Ngày nhận phòng dự kiến không được ở trong quá khứ.");
                    return;
                  }
                  if (formData.ngayNhanPhong <= formData.hanThanhToan) {
                    alert("Ngày nhận phòng phải sau hạn thanh toán.");
                    return;
                  }

                  const activeSchedule = (formData.schedules || []).find(
                    (s: any) => s.maPhieuDk === formData.maPhieuDK
                  );
                  if (activeSchedule && activeSchedule.ngayHen) {
                    const henDate = new Date(activeSchedule.ngayHen);
                    const nhanDate = new Date(formData.ngayNhanPhong);
                    if (nhanDate.getTime() <= henDate.getTime()) {
                      alert(`Ngày nhận phòng dự kiến phải sau ngày hẹn của lịch xem phòng (${format(henDate, "dd/MM/yyyy HH:mm")}).`);
                      return;
                    }
                  }

                  void handleAction(() => createDeposit({
                    ...formData,
                    maNVSale: currentUser.id || "ND_001",
                  }), "Đã khởi tạo phiếu cọc nháp thành công.");
                }}
                className="bg-[#10B981] text-white font-bold px-6 py-2 text-sm hover:bg-[#059669] transition rounded-sm"
                disabled={actionBusy}
              >
                Lưu & Xác Nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Ghi nhận đóng tiền cọc (thực hiện thanh toán cọc) */}
      {activeModal === "payDeposit" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg bg-white border border-neutral-300 rounded shadow-lg overflow-hidden">
            <div className="bg-[#F9FAFB] border-b border-neutral-300 px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-neutral-900">Xử Lý Thanh Toán Đặt Cọc</h3>
              <button onClick={() => setActiveModal(null)} className="text-neutral-400 hover:text-neutral-700 text-2xl font-bold leading-none">×</button>
            </div>

            <div className="p-6 space-y-4">
              {/* Mã Phiếu Cọc (MaPhieuDC) */}
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Mã Phiếu Cọc (MaPhieuDC)</label>
                <input
                  type="text"
                  className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed rounded-sm"
                  value={selectedItem?.ma_phieu_dc || ""}
                  disabled
                />
              </div>

              {/* Số Tiền Đặt Cọc (SoTienCoc) */}
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Số Tiền Đặt Cọc (SoTienCoc)</label>
                <input
                  type="text"
                  className="w-full border border-neutral-300 p-2 text-sm bg-neutral-100 cursor-not-allowed font-semibold text-emerald-800 rounded-sm"
                  value={selectedItem ? formatCurrency(selectedItem.so_tien_coc) : ""}
                  disabled
                />
              </div>

              {/* Phương Thức Thanh Toán */}
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Phương Thức Thanh Toán</label>
                <select
                  className="w-full border border-neutral-300 p-2 text-sm bg-white focus:outline-none cursor-pointer rounded-sm"
                  value={formData.method || "Tiền mặt"}
                  onChange={(e) => setFormData({ ...formData, method: e.target.value })}
                >
                  <option value="Tiền mặt">Tiền mặt</option>
                  <option value="Banking">Banking (Chuyển khoản)</option>
                </select>
              </div>

              {/* Minh Chứng Giao Dịch (Banking Bill) */}
              {formData.method === "Banking" && (
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-neutral-700">Minh Chứng Giao Dịch (Banking Bill)</label>
                  <div className="flex gap-2 items-center">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        className="w-full border border-neutral-300 p-2 pr-10 text-sm bg-white focus:outline-none rounded-sm"
                        placeholder="Đường dẫn ảnh hoặc mã giao dịch..."
                        value={formData.billImage || ""}
                        onChange={(e) => setFormData({ ...formData, billImage: e.target.value })}
                      />
                      <span className="absolute right-3 top-2.5 text-neutral-400 pointer-events-none">📎</span>
                    </div>
                    <label className="bg-neutral-900 text-white hover:bg-neutral-800 text-xs font-bold px-3 py-2.5 rounded cursor-pointer shrink-0 transition">
                      {uploading ? "Đang tải..." : "Tải ảnh lên"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;

                          setUploading(true);
                          const buckets = ["minh_chung_thanh_toan", "minh_chung_thanh _toan", "banking_bills", "banking-bills", "bills", "images"];
                          let success = false;
                          let finalUrl = "";
                          let lastErrorMsg = "";

                          for (const bucket of buckets) {
                            try {
                              const res = await uploadBillFile(file, bucket);
                              if (res && (res.filePath || res.publicUrl)) {
                                finalUrl = res.filePath || res.publicUrl;
                                success = true;
                                break;
                              }
                            } catch (err: any) {
                              lastErrorMsg = err.message || String(err);
                            }
                          }

                          setUploading(false);

                          if (success) {
                            setFormData((prev: any) => ({ ...prev, billImage: finalUrl }));
                            alert("Tải lên minh chứng thành công!");
                          } else {
                            alert(
                              `Không thể tải ảnh lên bất kỳ bucket nào ('minh_chung_thanh_toan', 'banking_bills', 'banking-bills', 'bills', 'images').\nVui lòng kiểm tra lại cấu hình bucket trên Supabase.\nChi tiết lỗi gần nhất: ${lastErrorMsg}`
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="bg-[#F9FAFB] border-t border-neutral-300 px-6 py-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="bg-[#F3F4F6] text-black font-semibold border border-neutral-300 px-5 py-2 text-sm hover:bg-neutral-200 transition rounded-sm"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                onClick={() => {
                  if (formData.method === "Banking" && !formData.billImage) {
                    alert("Vui lòng tải lên ảnh minh chứng giao dịch banking.");
                    return;
                  }
                  void handleAction(
                    () =>
                      payDeposit(selectedItem.ma_phieu_dc, {
                        method: formData.method,
                        evidence: formData.billImage,
                      }),
                    "Giao dịch thanh toán cọc đã được lưu nhận.",
                  );
                }}
                className="bg-[#10B981] text-white font-bold px-6 py-2 text-sm hover:bg-[#059669] transition rounded-sm"
                disabled={actionBusy}
              >
                Lưu / Xác Nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Lập hợp đồng mới */}
      {activeModal === "createContract" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white border border-neutral-300 rounded shadow-lg p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4">
              <div>
                <h3 className="text-2xl font-bold">
                  Lập Hợp Đồng Thuê Homestay
                </h3>
                <p className="mt-2 text-base text-neutral-600">
                  Tra cứu khách theo CCCD trước, sau đó hệ thống sẽ dùng phiếu
                  đặt cọc đã thành công gần nhất để tạo hợp đồng.
                </p>
              </div>
              <button
                className="text-neutral-400 hover:text-neutral-700 font-bold text-3xl leading-none"
                onClick={() => setActiveModal(null)}
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              <section className="rounded border border-neutral-200 bg-neutral-50 p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
                      Tra cứu khách hàng chính
                    </h4>
                    <p className="mt-1 text-sm text-neutral-500">
                      Nhập CCCD, số điện thoại hoặc mã phiếu đăng ký để lấy đúng phiếu cọc đã
                      thanh toán.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <input
                    type="text"
                    className="min-w-0 flex-1 border p-3 text-base"
                    value={formData.identity || ""}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setFormData({ ...formData, identity: value });
                      if (contractLookupError) {
                        setContractLookupError("");
                      }
                    }}
                    maxLength={12}
                    placeholder="Nhập CCCD hoặc SĐT"
                  />
                  <button
                    className="shrink-0 border border-neutral-900 bg-neutral-900 px-5 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
                    onClick={handleLookupContractCustomer}
                    disabled={contractLookupBusy}
                  >
                    {contractLookupBusy ? "Đang tra cứu..." : "Tra cứu"}
                  </button>
                </div>
                {contractLookupError && (
                  <p className="text-sm font-medium text-red-600">
                    {contractLookupError}
                  </p>
                )}
              </section>

              <section className="rounded border border-neutral-200 bg-white p-5 space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
                  Thông tin khách hàng chính
                </h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Họ tên
                    </label>
                    <input
                      className="w-full border p-3 text-sm bg-neutral-50"
                      value={contractLookup?.customer?.hoTen || ""}
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      CCCD
                    </label>
                    <input
                      className="w-full border p-3 text-sm bg-neutral-50"
                      value={contractLookup?.customer?.cccd || ""}
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Số điện thoại
                    </label>
                    <input
                      className="w-full border p-3 text-sm bg-neutral-50"
                      value={contractLookup?.customer?.soDienThoai || ""}
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Email
                    </label>
                    <input
                      className="w-full border p-3 text-sm bg-neutral-50"
                      value={contractLookup?.customer?.email || ""}
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Giới tính
                    </label>
                    <input
                      className="w-full border p-3 text-sm bg-neutral-50"
                      value={
                        contractLookup?.customer?.gioiTinh ||
                        contractLookup?.customer?.gioi_tinh ||
                        ""
                      }
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Ngày sinh
                    </label>
                    <input
                      className="w-full border p-3 text-sm bg-neutral-50"
                      value={
                        contractLookup?.customer?.ngaySinh ||
                        contractLookup?.customer?.ngay_sinh ||
                        ""
                      }
                      readOnly
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase mb-1">
                      Phiếu cọc đủ điều kiện
                    </label>
                    <input
                      className="w-full border p-3 text-sm bg-neutral-50"
                      value={
                        currentContractLookupDeposit
                          ? `${currentContractLookupDeposit.maPhieuDc} - ${currentContractLookupDeposit.phongGiuong || "Chưa gán phòng/giường"}`
                          : ""
                      }
                      readOnly
                    />
                  </div>
                </div>
                {contractLookup && !currentContractLookupDeposit && (
                  <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                    Khách hàng này chưa có phiếu cọc ở trạng thái{" "}
                    <span className="font-semibold">Đã đặt cọc</span>.
                  </div>
                )}
              </section>

              <section className="rounded border border-neutral-200 bg-white p-5 space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
                  Thông tin hợp đồng
                </h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Tiền thuê / tháng
                    </label>
                    <input
                      type="number"
                      className="h-14 w-full rounded-lg border border-neutral-400 bg-white px-4 text-base font-medium text-neutral-900 shadow-sm"
                      value={formData.rent || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          rent: Number(e.target.value),
                        })
                      }
                      placeholder="Ví dụ: 2500000"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Số người ở
                    </label>
                    <input
                      type="number"
                      min={1}
                      className="h-14 w-full rounded-lg border border-neutral-400 bg-white px-4 text-base font-medium text-neutral-900 shadow-sm focus:outline-none"
                      value={formData.tenantCount !== undefined ? formData.tenantCount : Math.max(1, tenantMembers.length + 1)}
                      onChange={(e) => {
                        const val = Math.max(1, parseInt(e.target.value) || 1);
                        setFormData({ ...formData, tenantCount: val });
                      }}
                    />
                  </div>
                  <div>
                    <DateCalendarField
                      label="Ngày dọn vào ở (Bắt đầu HĐ)"
                      value={formData.startDate || ""}
                      onChange={(nextValue) =>
                        setFormData({ ...formData, startDate: nextValue })
                      }
                    />
                  </div>
                  <div>
                    <DateCalendarField
                      label="Ngày kết thúc hợp đồng"
                      value={formData.endDate || ""}
                      onChange={(nextValue) =>
                        setFormData({ ...formData, endDate: nextValue })
                      }
                      readOnly={true}
                    />
                  </div>
                </div>
              </section>

              {(formData.tenantCount !== undefined ? formData.tenantCount : Math.max(1, tenantMembers.length + 1)) >= 2 && (
                <section className="rounded border border-neutral-200 bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
                        Thành viên ở cùng
                      </h4>
                      <p className="mt-1 text-sm text-neutral-500">
                        Mỗi thành viên nhập thành một nhóm trường riêng.
                      </p>
                    </div>
                    <button
                      className="border border-neutral-300 px-3 py-2 text-sm font-semibold hover:bg-neutral-50"
                      onClick={addTenantMember}
                      type="button"
                    >
                      Thêm thành viên
                    </button>
                  </div>

                  <div className="space-y-4">
                    {tenantMembers.length === 0 ? (
                      <div className="rounded border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm text-neutral-500">
                        Chưa có thành viên đi kèm. Bấm{" "}
                        <span className="font-semibold">Thêm thành viên</span> nếu
                        ở nhóm.
                      </div>
                    ) : (
                      tenantMembers.map((member: any, index: number) => (
                        <div
                          key={`tenant-${index}`}
                          className="rounded border border-neutral-200 bg-neutral-50 p-4 space-y-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-bold text-neutral-700">
                              Thành viên {index + 1}
                            </p>
                            <button
                              className="text-sm font-semibold text-red-600 hover:underline"
                              onClick={() => removeTenantMember(index)}
                              type="button"
                            >
                              Xóa
                            </button>
                          </div>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="block text-xs font-bold uppercase mb-1">
                                Họ tên
                              </label>
                              <input
                                className="w-full border p-3 text-sm"
                                value={member.fullName || ""}
                                onChange={(e) =>
                                  updateTenantMember(
                                    index,
                                    "fullName",
                                    e.target.value,
                                  )
                                }
                                placeholder="Nhập họ tên"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase mb-1">
                                CCCD
                              </label>
                              <input
                                className="w-full border p-3 text-sm"
                                value={member.cccd || ""}
                                onChange={(e) =>
                                  updateTenantMember(
                                    index,
                                    "cccd",
                                    e.target.value,
                                  )
                                }
                                placeholder="Nhập CCCD"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase mb-1">
                                Số điện thoại
                              </label>
                              <input
                                className="w-full border p-3 text-sm"
                                value={member.phone || ""}
                                onChange={(e) =>
                                  updateTenantMember(
                                    index,
                                    "phone",
                                    e.target.value,
                                  )
                                }
                                placeholder="Nhập SĐT"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase mb-1">
                                Email
                              </label>
                              <input
                                className="w-full border p-3 text-sm"
                                value={member.email || ""}
                                onChange={(e) =>
                                  updateTenantMember(
                                    index,
                                    "email",
                                    e.target.value,
                                  )
                                }
                                placeholder="Nhập email"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase mb-1">
                                Giới tính
                              </label>
                              <select
                                className="w-full h-12 rounded border border-neutral-300 bg-white px-3 text-sm"
                                value={member.gender || ""}
                                onChange={(e) =>
                                  updateTenantMember(
                                    index,
                                    "gender",
                                    e.target.value,
                                  )
                                }
                              >
                                <option value="">Chọn giới tính</option>
                                <option value="Nam">Nam</option>
                                <option value="Nữ">Nữ</option>
                                <option value="Khác">Khác</option>
                              </select>
                            </div>
                            <div>
                              <DateCalendarField
                                label="Ngày sinh"
                                value={member.dob || ""}
                                onChange={(nextValue) =>
                                  updateTenantMember(index, "dob", nextValue)
                                }
                                isDOB={true}
                                inputClassName="w-full border border-neutral-300 p-3 text-sm rounded bg-white"
                              />
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              )}

              <section className="rounded border border-neutral-200 bg-neutral-50 p-5 space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
                  Tóm tắt hợp đồng
                </h4>
                <div className="grid gap-3 text-sm">
                  <div className="grid gap-1">
                    <span className="text-xs font-bold uppercase text-neutral-500">
                      Khách hàng chính
                    </span>
                    <span className="font-semibold">
                      {contractLookup?.customer?.hoTen || "Chưa tra cứu"}
                    </span>
                  </div>
                  <div className="grid gap-1">
                    <span className="text-xs font-bold uppercase text-neutral-500">
                      Phiếu cọc
                    </span>
                    <span className="font-semibold">
                      {currentContractLookupDeposit
                        ? `${currentContractLookupDeposit.maPhieuDc} (${currentContractLookupDeposit.phongGiuong || "Chưa gán phòng/giường"})`
                        : "Chưa có phiếu cọc hợp lệ"}
                    </span>
                  </div>
                  <div className="grid gap-1">
                    <span className="text-xs font-bold uppercase text-neutral-500">
                      Trạng thái dự kiến
                    </span>
                    <span className="font-semibold text-amber-700">
                      Chờ thanh toán kỳ đầu
                    </span>
                  </div>
                  <div className="grid gap-1">
                    <span className="text-xs font-bold uppercase text-neutral-500">
                      Thành viên đi kèm
                    </span>
                    <span className="font-semibold">
                      {tenantMembers.length
                        ? tenantMembers
                          .map(
                            (member: any) =>
                              member.fullName ||
                              member.cccd ||
                              member.phone ||
                              "Chưa điền",
                          )
                          .join(", ")
                        : "Không có"}
                    </span>
                  </div>
                </div>
                <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                  Hợp đồng chỉ được tạo khi khách đã có phiếu cọc trạng thái{" "}
                  <span className="font-semibold">Đã đặt cọc</span>.
                </div>
              </section>
            </div>

            <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800 disabled:opacity-60"
                onClick={() => {
                  if (!formData.startDate) {
                    alert("Lỗi: Vui lòng chọn ngày bắt đầu dọn vào ở.");
                    return;
                  }
                  const todayStr = new Date().toISOString().slice(0, 10);
                  if (formData.startDate <= todayStr) {
                    alert("Lỗi: Ngày bắt đầu dọn vào ở phải lớn hơn ngày hiện tại.");
                    return;
                  }
                  if (!formData.endDate) {
                    alert("Lỗi: Vui lòng chọn ngày kết thúc hợp đồng.");
                    return;
                  }
                  if (formData.endDate <= formData.startDate) {
                    alert("Lỗi: Ngày kết thúc hợp đồng phải sau ngày bắt đầu thuê.");
                    return;
                  }

                  const tenantCount = Number(formData.tenantCount || 1);
                  const expectedMembersCount = tenantCount - 1;
                  if (tenantCount > 1) {
                    if (tenantMembers.length !== expectedMembersCount) {
                      alert(`Lỗi: Số người ở là ${tenantCount}, bạn bắt buộc phải điền thông tin của đúng ${expectedMembersCount} thành viên ở cùng.`);
                      return;
                    }
                  } else {
                    if (tenantMembers.length > 0) {
                      alert("Lỗi: Số người ở là 1, không được thêm thành viên ở cùng.");
                      return;
                    }
                  }

                  for (let i = 0; i < tenantMembers.length; i++) {
                    const member = tenantMembers[i];
                    if (!member.fullName || !member.fullName.trim()) {
                      alert(`Lỗi: Họ tên thành viên thứ ${i + 1} không được để trống.`);
                      return;
                    }
                    const cleanCccd = String(member.cccd || "").replace(/\D/g, "");
                    if (cleanCccd.length !== 12) {
                      alert(`Lỗi: Số CCCD thành viên thứ ${i + 1} phải có đúng 12 chữ số.`);
                      return;
                    }
                    if (!member.phone || !member.phone.trim()) {
                      alert(`Lỗi: Số điện thoại thành viên thứ ${i + 1} không được để trống.`);
                      return;
                    }
                    if (!member.gender) {
                      alert(`Lỗi: Giới tính thành viên thứ ${i + 1} không được để trống.`);
                      return;
                    }
                    if (!member.dob) {
                      alert(`Lỗi: Ngày sinh thành viên thứ ${i + 1} không được để trống.`);
                      return;
                    }
                  }

                  void handleAction(
                    () =>
                      createContract({
                        ...formData,
                        members: tenantMembers,
                        tenantCount,
                      }),
                    "Đã lập hợp đồng chính thức ở trạng thái Chờ thanh toán kỳ đầu.",
                  );
                }}
                disabled={
                  actionBusy || !contractLookup || !currentContractLookupDeposit
                }
              >
                Xác nhận lập hợp đồng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Lập hóa đơn/phiếu thu kỳ đầu (Kế toán) */}
      {activeModal === "createInitialReceipt" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded border border-neutral-300 bg-white p-6 shadow-lg">
            <div className="flex flex-col gap-3 border-b border-neutral-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
                  Phiếu thu kỳ đầu
                </p>
                <h3 className="mt-1 text-2xl font-bold">
                  Lập Phiếu Thu Kỳ Đầu
                </h3>
                <p className="mt-1 text-sm text-neutral-500">
                  Kiểm tra thông tin hợp đồng, khách thuê và phòng trước khi lưu
                  phiếu thu.
                </p>
              </div>
              <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                Chưa thanh toán
              </span>
            </div>

            {apiError && (
              <div className="mt-4 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                <span className="font-bold">Lỗi: </span>
                {apiError}
              </div>
            )}

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <section className="rounded border border-neutral-200 bg-neutral-50 p-4">
                <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-500">
                  Người thuê
                </h4>
                <div className="mt-3 space-y-2 text-sm">
                  <p>
                    <span className="text-neutral-500">Họ tên:</span>{" "}
                    <span className="font-semibold">
                      {selectedItem?.khachHang ||
                        selectedItem?.hoTen ||
                        "Chưa có dữ liệu"}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500">Số điện thoại:</span>{" "}
                    <span className="font-semibold">
                      {selectedItem?.soDienThoai ||
                        selectedItem?.phone ||
                        "Chưa có dữ liệu"}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500">CCCD:</span>{" "}
                    <span className="font-semibold">
                      {selectedItem?.cccd || "Chưa có dữ liệu"}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500">Số người ở:</span>{" "}
                    <span className="font-semibold">
                      {selectedContractMemberCount(selectedItem)} người
                    </span>
                  </p>
                  <p className="leading-6">
                    <span className="text-neutral-500">Thành viên:</span>{" "}
                    <span className="font-semibold">
                      {selectedContractMembers(selectedItem).length > 0
                        ? selectedContractMembers(selectedItem).join(", ")
                        : "Không có người đi kèm"}
                    </span>
                  </p>
                </div>
              </section>

              <section className="rounded border border-neutral-200 bg-neutral-50 p-4">
                <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-500">
                  Phòng và hợp đồng
                </h4>
                <div className="mt-3 space-y-2 text-sm">
                  <p>
                    <span className="text-neutral-500">Mã hợp đồng:</span>{" "}
                    <span className="font-semibold">
                      {selectedItem?.maHopDong}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500">Phòng/Giường:</span>{" "}
                    <span className="font-semibold">
                      {selectedItem?.phongGiuong || "Chưa có dữ liệu"}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500">Ngày bắt đầu:</span>{" "}
                    <span className="font-semibold">
                      {selectedItem?.ngayBD || "Chưa có dữ liệu"}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500">Ngày kết thúc:</span>{" "}
                    <span className="font-semibold">
                      {selectedItem?.ngayKT || "Chưa có dữ liệu"}
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500">Thời hạn thuê:</span>{" "}
                    <span className="font-semibold">
                      {selectedItem?.soThangThue || "-"} tháng
                    </span>
                  </p>
                  <p>
                    <span className="text-neutral-500">Trạng thái HĐ:</span>{" "}
                    <span className="font-semibold text-amber-700">
                      {selectedItem?.trangThai}
                    </span>
                  </p>
                </div>
              </section>
            </div>

            <section className="mt-4 rounded border border-neutral-200 bg-white">
              <div className="border-b border-neutral-200 bg-[#fbfcf8] px-4 py-3">
                <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
                  Chi tiết khoản thu
                </h4>
              </div>
              <div className="divide-y divide-neutral-100 text-sm">
                <div className="grid grid-cols-[1fr_120px_150px] gap-3 px-4 py-3 max-sm:grid-cols-1">
                  <div>
                    <p className="font-semibold">Tiền thuê tháng đầu</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      Tính theo tiền thuê phòng/giường trong hợp đồng.
                    </p>
                  </div>
                  <div className="text-neutral-500 sm:text-right">1 tháng</div>
                  <div className="font-semibold text-neutral-900 sm:text-right">
                    {formatCurrency(selectedItem?.tienThuePhongGiuong || 0)}
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_120px_150px] gap-3 px-4 py-3 max-sm:grid-cols-1">
                  <div>
                    <p className="font-semibold">Phí cố định khởi tạo</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      Internet, vệ sinh và thiết lập ban đầu.
                    </p>
                  </div>
                  <div className="text-neutral-500 sm:text-right">1 lần</div>
                  <div className="font-semibold text-neutral-900 sm:text-right">
                    {formatCurrency(450000)}
                  </div>
                </div>
              </div>
              <div className="grid gap-3 border-t border-emerald-100 bg-emerald-50 px-4 py-4 sm:grid-cols-[1fr_220px] sm:items-center">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.1em] text-emerald-800">
                    Tổng tiền thanh toán kỳ đầu
                  </p>
                  <p className="mt-1 text-xs text-emerald-700">
                    Không bao gồm điện, nước hoặc chi phí phát sinh sau khi vào
                    ở.
                  </p>
                </div>
                <input
                  type="text"
                  className="w-full border-0 bg-transparent px-0 py-0 text-right text-lg font-bold text-emerald-800 shadow-none outline-none"
                  value={formatCurrency(Number(formData.total || 0))}
                  readOnly
                />
              </div>
            </section>

            <div className="mt-4 grid items-stretch gap-4 md:grid-cols-[1fr_1.4fr]">
              <label className="flex h-full flex-col">
                <span className="mb-1 block text-xs font-bold uppercase tracking-[0.1em] text-neutral-500">
                  Phương thức dự kiến
                </span>
                <select
                  className="min-h-[48px] flex-1 rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
                  value={formData.paymentMethod || "Tiền mặt"}
                  onChange={(e) =>
                    setFormData({ ...formData, paymentMethod: e.target.value })
                  }
                >
                  <option value="Tiền mặt">Tiền mặt</option>
                  <option value="Banking">Banking</option>
                </select>
              </label>
              <div className="flex min-h-[48px] items-center rounded border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
                Phiếu thu kỳ đầu chỉ gồm tiền phòng và phí cố định khởi tạo. Kế
                toán không nhập chỉ số điện nước ở bước này.
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-neutral-200 pt-4">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={async () => {
                  setActionBusy(true);
                  setApiError("");
                  setActionMessage("");
                  try {
                    await createInitialReceipt(selectedItem.maHopDong, {
                      total: formData.total,
                      paymentMethod: formData.paymentMethod,
                      startDate: selectedItem.ngayBD,
                      endDate: selectedItem.ngayKT,
                    });
                    setActionMessage(
                      "Đã lưu phiếu thu kỳ đầu ở trạng thái Chưa thanh toán. Chọn cách xử lý tiếp theo.",
                    );
                    setActiveModal("initialReceiptDecision");
                  } catch (e: any) {
                    setApiError(e.message || "Thao tác thất bại.");
                  } finally {
                    setActionBusy(false);
                  }
                }}
                disabled={actionBusy}
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7b. Xử lý phiếu thu kỳ đầu sau khi lưu */}
      {activeModal === "initialReceiptDecision" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded border border-neutral-300 bg-white p-6 shadow-lg">
            <div className="border-b border-neutral-200 pb-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
                Phiếu thu đã được lưu
              </p>
              <h3 className="mt-1 text-2xl font-bold">
                Xử Lý Thanh Toán Kỳ Đầu
              </h3>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <p>
                Hợp đồng:{" "}
                <span className="font-semibold">{selectedItem?.maHopDong}</span>
              </p>
              <p>
                Tổng tiền:{" "}
                <span className="font-semibold text-emerald-800">
                  {formatCurrency(formData.total)}
                </span>
              </p>
              <p>
                Phương thức:{" "}
                <span className="font-semibold">
                  {formData.paymentMethod || "Tiền mặt"}
                </span>
              </p>
              <p className="text-neutral-500">
                Nếu khách đã đóng tiền tại chỗ, xác nhận thanh toán để chuyển
                hợp đồng sang trạng thái Chờ bàn giao. Nếu chưa đóng, lưu để xử
                lý sau trong lịch sử phiếu thu.
              </p>
            </div>

            <div className="mt-5 grid gap-3 border-t border-neutral-200 pt-4 sm:grid-cols-2">
              <button
                className="border border-neutral-300 px-4 py-3 text-sm font-semibold hover:bg-neutral-50"
                onClick={async () => {
                  setActiveModal(null);
                  setSelectedItem(null);
                  setFormData({});
                  setActionMessage(
                    "Đã lưu phiếu thu kỳ đầu ở trạng thái Chưa thanh toán.",
                  );
                  await fetchData();
                }}
                disabled={actionBusy}
              >
                Lưu để xử lý sau
              </button>
              <button
                className="bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
                onClick={() =>
                  handleAction(
                    () =>
                      confirmReceipt(selectedItem.maHopDong, 1, {
                        paymentMethod: formData.paymentMethod || "Tiền mặt",
                      }),
                    "Đã xác nhận thanh toán phiếu thu kỳ đầu.",
                  )
                }
                disabled={actionBusy}
              >
                Xác nhận thanh toán
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. Lập phiếu thu điện nước thường kỳ (Kế toán) */}
      {activeModal === "createMonthlyReceipt" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-bold">
              Lập Hóa Đơn Tiền Phòng & Điện Nước Thường Kỳ
            </h3>
            <div className="grid gap-3 grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Chỉ số Điện cũ
                </label>
                <input
                  type="number"
                  className="w-full border p-2 text-sm bg-neutral-50"
                  value={formData.dienCu}
                  onChange={(e) =>
                    setFormData({ ...formData, dienCu: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Chỉ số Điện mới
                </label>
                <input
                  type="number"
                  className="w-full border p-2 text-sm"
                  value={formData.dienMoi}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      dienMoi: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Chỉ số Nước cũ
                </label>
                <input
                  type="number"
                  className="w-full border p-2 text-sm bg-neutral-50"
                  value={formData.nuocCu}
                  onChange={(e) =>
                    setFormData({ ...formData, nuocCu: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Chỉ số Nước mới
                </label>
                <input
                  type="number"
                  className="w-full border p-2 text-sm"
                  value={formData.nuocMoi}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      nuocMoi: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={() =>
                  handleAction(
                    () =>
                      createMonthlyReceipt(selectedItem.maHopDong, formData),
                    "Đã xuất hóa đơn và gửi thông báo công nợ thường kỳ.",
                  )
                }
                disabled={actionBusy}
              >
                Xác nhận lập hóa đơn
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. Lịch sử phiếu thu & Xác nhận thanh toán hóa đơn */}
      {activeModal === "receipts" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-4xl rounded border border-neutral-300 bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
                  Lịch sử phiếu thu
                </p>
                <h3 className="mt-1 text-2xl font-bold">
                  Hợp đồng {selectedItem?.maHopDong}
                </h3>
              </div>
              <button
                className="text-2xl font-bold leading-none text-neutral-500 hover:text-black"
                onClick={() => setActiveModal(null)}
              >
                ×
              </button>
            </div>

            <div className="mt-5 max-h-[420px] overflow-auto rounded border border-neutral-200">
              <table className="min-w-[820px] w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                    <th className="px-4 py-3">Kỳ</th>
                    <th className="px-4 py-3">Loại</th>
                    <th className="px-4 py-3 text-right">Tổng tiền</th>
                    <th className="px-4 py-3 text-center">Điện mới</th>
                    <th className="px-4 py-3 text-center">Nước mới</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Xử lý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 bg-white">
                  {receiptsList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-neutral-400"
                      >
                        Chưa có phiếu thu nào
                      </td>
                    </tr>
                  ) : (
                    receiptsList.map((r) => (
                      <tr key={r.stt_ky_thu} className="hover:bg-neutral-50">
                        <td className="p-2 font-semibold">Kỳ {r.stt_ky_thu}</td>
                        <td className="p-2">{r.loai_phieu_thu}</td>
                        <td className="p-2 font-bold text-emerald-800">
                          {formatCurrency(r.tong_tien_can_dong)}
                        </td>
                        <td className="p-2">{r.chi_so_dien || "-"}</td>
                        <td className="p-2">{r.chi_so_nuoc || "-"}</td>
                        <td className="p-2">
                          <span
                            className={`px-2 py-0.5 text-xs font-semibold rounded-full ${r.trang_thai === "Đã thanh toán"
                              ? "bg-green-100 text-green-800"
                              : r.trang_thai === "Chưa thanh toán"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-800"
                              }`}
                          >
                            {r.trang_thai}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="ml-auto flex w-[170px] flex-col gap-2">
                            {r.trang_thai === "Chưa thanh toán" && (
                              <button
                                className="rounded bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                                onClick={async () => {
                                  await handleAction(
                                    () =>
                                      confirmReceipt(
                                        selectedItem.maHopDong,
                                        r.stt_ky_thu,
                                        { paymentMethod: "Tiền mặt" },
                                      ),
                                    `Đã xác nhận thanh toán phiếu thu kỳ ${r.stt_ky_thu}.`,
                                  );
                                  const list = await fetchReceipts(
                                    selectedItem.maHopDong,
                                  );
                                  setReceiptsList(list);
                                }}
                              >
                                Xác nhận thanh toán
                              </button>
                            )}
                            {r.trang_thai !== "Hủy" && (
                              <button
                                className="rounded border border-red-300 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                                onClick={async () => {
                                  if (!window.confirm("Bạn có thật sự muốn xóa/hủy phiếu thu này không?")) {
                                    return;
                                  }
                                  await handleAction(
                                    () =>
                                      deleteReceipt(
                                        selectedItem.maHopDong,
                                        r.stt_ky_thu,
                                      ),
                                    `Đã hủy hóa đơn kỳ ${r.stt_ky_thu} do lỗi nhầm chỉ số.`,
                                  );
                                  const list = await fetchReceipts(
                                    selectedItem.maHopDong,
                                  );
                                  setReceiptsList(list);
                                }}
                              >
                                Xóa/Hủy
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 10. Lập biên bản bàn giao phòng/giường (Quản lý) */}
      {activeModal === "completeHandover" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded border border-neutral-300 bg-white p-6 shadow-lg">
            <div className="border-b border-neutral-200 pb-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
                Biên bản bàn giao
              </p>
              <h3 className="mt-1 text-2xl font-bold">Bàn Giao Phòng/Giường</h3>
              <p className="mt-1 text-sm text-neutral-500">
                Kiểm tra chìa khóa, thẻ ra vào và hiện trạng trước khi kích hoạt
                hợp đồng.
              </p>
            </div>

            {!selectedItem ? (
              <div className="mt-5 space-y-3 rounded border border-neutral-200 bg-neutral-50 p-4 text-sm">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500 font-semibold">
                    Chọn hợp đồng chờ bàn giao *
                  </span>
                  <select
                    className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
                    value={formData.maHopDong || ""}
                    onChange={(e) => {
                      const contractId = e.target.value;
                      setFormData({
                        ...formData,
                        maHopDong: contractId,
                      });
                    }}
                  >
                    <option value="">-- Chọn hợp đồng --</option>
                    {contracts
                      .filter((c) => c.trangThai === "Chờ bàn giao")
                      .map((c) => (
                        <option key={c.maHopDong} value={c.maHopDong}>
                          {c.maHopDong} - {c.khachHang} ({c.phongGiuong})
                        </option>
                      ))}
                  </select>
                </label>
                {formData.maHopDong && (() => {
                  const matched = contracts.find((c) => c.maHopDong === formData.maHopDong);
                  if (!matched) return null;
                  return (
                    <div className="grid gap-2 border-t border-neutral-200 pt-3 text-xs sm:grid-cols-2">
                      <p>
                        <span className="text-neutral-500 font-medium">Khách hàng:</span>{" "}
                        <span className="font-semibold text-neutral-900">{matched.khachHang}</span>
                      </p>
                      <p>
                        <span className="text-neutral-500 font-medium">Phòng/Giường:</span>{" "}
                        <span className="font-semibold text-neutral-900">{matched.phongGiuong}</span>
                      </p>
                      <p>
                        <span className="text-neutral-500 font-medium">Ngày bắt đầu:</span>{" "}
                        <span className="font-semibold text-neutral-900">{matched.ngayBD}</span>
                      </p>
                      <p>
                        <span className="text-neutral-500 font-medium">Số điện thoại:</span>{" "}
                        <span className="font-semibold text-neutral-900">{matched.soDienThoai || "N/A"}</span>
                      </p>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="mt-5 grid gap-3 rounded border border-neutral-200 bg-neutral-50 p-4 text-sm sm:grid-cols-2">
                <p>
                  <span className="text-neutral-500">Hợp đồng:</span>{" "}
                  <span className="font-semibold">{selectedItem?.maHopDong}</span>
                </p>
                <p>
                  <span className="text-neutral-500">Khách hàng:</span>{" "}
                  <span className="font-semibold">
                    {selectedItem?.khachHang ||
                      selectedItem?.hoTen ||
                      "Chưa có dữ liệu"}
                  </span>
                </p>
                <p>
                  <span className="text-neutral-500">Phòng/Giường:</span>{" "}
                  <span className="font-semibold">
                    {selectedItem?.phongGiuong || "Chưa có dữ liệu"}
                  </span>
                </p>
                <p>
                  <span className="text-neutral-500">Trạng thái:</span>{" "}
                  <span className="font-semibold text-blue-700">
                    {selectedItem?.trangThai}
                  </span>
                </p>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <section className="rounded border border-neutral-200 bg-white p-4">
                <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
                  Thời gian bàn giao
                </h4>
                <div className="mt-3">
                  <DateCalendarField
                    label="Ngày bàn giao"
                    value={formData.handoverDate || ""}
                    onChange={(val) => setFormData({ ...formData, handoverDate: val })}
                    inputClassName="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
                  />
                </div>
              </section>

              <section className="rounded border border-neutral-200 bg-white p-4">
                <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
                  Vật dụng bàn giao
                </h4>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Chìa khóa
                    </span>
                    <input
                      type="number"
                      min={0}
                      className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
                      value={formData.keys}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          keys: Number(e.target.value),
                        })
                      }
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Thẻ ra vào
                    </span>
                    <input
                      type="number"
                      min={0}
                      className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
                      value={formData.cards}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          cards: Number(e.target.value),
                        })
                      }
                    />
                  </label>
                </div>
              </section>

              <section className="rounded border border-neutral-200 bg-white p-4">
                <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
                  Hiện trạng bàn giao
                </h4>
                <div className="mt-3 space-y-4">
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Khu vực phòng/giường
                    </span>
                    <input
                      type="text"
                      className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm"
                      value={formData.areaCondition || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          areaCondition: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Tài sản và thiết bị
                    </span>
                    <input
                      type="text"
                      className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm"
                      value={formData.assetCondition || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          assetCondition: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Ghi chú
                    </span>
                    <textarea
                      className="min-h-[88px] w-full resize-y rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
                      value={formData.note || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, note: e.target.value })
                      }
                    />
                  </label>
                </div>
              </section>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 border-t border-neutral-200 pt-4 sm:flex-row sm:justify-end">
              <button
                className="border border-neutral-300 px-4 py-2.5 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                onClick={() => {
                  const targetContractId = selectedItem?.maHopDong || formData.maHopDong;
                  if (!targetContractId) {
                    alert("Vui lòng chọn hợp đồng!");
                    return;
                  }
                  if (!formData.handoverDate) {
                    alert("Vui lòng chọn ngày bàn giao!");
                    return;
                  }
                  const todayStr = new Date().toISOString().slice(0, 10);
                  const handoverStr = formData.handoverDate;
                  if (handoverStr < todayStr) {
                    alert("Lỗi: Ngày bàn giao không được trước ngày hiện tại.");
                    return;
                  }
                  
                  const contract = selectedItem || contracts.find((c: any) => c.maHopDong === formData.maHopDong);
                  if (contract && contract.ngayBD) {
                    if (handoverStr > contract.ngayBD) {
                      alert(`Lỗi: Ngày bàn giao không được sau ngày bắt đầu dọn vào ở của hợp đồng (${format(new Date(contract.ngayBD), "dd/MM/yyyy")}).`);
                      return;
                    }
                  }

                  handleAction(
                    () => completeHandover(targetContractId, {
                      ...formData,
                      managerId: currentUser.id,
                    }),
                    "Biên bản bàn giao hoàn thành, kích hoạt hợp đồng đang hoạt động.",
                  );
                }}
                disabled={actionBusy}
              >
                {actionBusy ? "Đang xử lý..." : "Ký bàn giao & bàn giao phòng"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cập nhật biên bản bàn giao (Quản lý) */}
      {activeModal === "updateHandover" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded border border-neutral-300 bg-white p-6 shadow-lg">
            <div className="border-b border-neutral-200 pb-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
                Biên bản bàn giao
              </p>
              <h3 className="mt-1 text-2xl font-bold">Cập Nhật Biên Bản Bàn Giao</h3>
              <p className="mt-1 text-sm text-neutral-500">
                Chỉnh sửa lại các thông tin hiện trạng, chìa khóa, thẻ từ và ngày bàn giao của biên bản.
              </p>
            </div>

            <div className="mt-5 grid gap-3 rounded border border-neutral-200 bg-neutral-50 p-4 text-sm sm:grid-cols-2">
              <p>
                <span className="text-neutral-500">Biên bản:</span>{" "}
                <span className="font-semibold">{selectedItem?.bienBanBanGiao?.maBienBan || "Chưa rõ"}</span>
              </p>
              <p>
                <span className="text-neutral-500">Hợp đồng:</span>{" "}
                <span className="font-semibold">{selectedItem?.maHopDong}</span>
              </p>
              <p>
                <span className="text-neutral-500">Khách hàng:</span>{" "}
                <span className="font-semibold">{selectedItem?.khachHang || "Chưa có dữ liệu"}</span>
              </p>
              <p>
                <span className="text-neutral-500">Phòng/Giường:</span>{" "}
                <span className="font-semibold">{selectedItem?.phongGiuong || "Chưa có dữ liệu"}</span>
              </p>
            </div>

            <div className="mt-5 space-y-4">
              <section className="rounded border border-neutral-200 bg-white p-4">
                <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
                  Thời gian bàn giao
                </h4>
                <div className="mt-3">
                  <DateCalendarField
                    label="Ngày bàn giao"
                    value={formData.handoverDate || ""}
                    onChange={(val) => setFormData({ ...formData, handoverDate: val })}
                    inputClassName="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
                  />
                </div>
              </section>

              <section className="rounded border border-neutral-200 bg-white p-4">
                <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
                  Vật dụng bàn giao
                </h4>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Chìa khóa
                    </span>
                    <input
                      type="number"
                      min={0}
                      className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
                      value={formData.keys}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          keys: Number(e.target.value),
                        })
                      }
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Thẻ ra vào
                    </span>
                    <input
                      type="number"
                      min={0}
                      className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm font-semibold"
                      value={formData.cards}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          cards: Number(e.target.value),
                        })
                      }
                    />
                  </label>
                </div>
              </section>

              <section className="rounded border border-neutral-200 bg-white p-4">
                <h4 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-600">
                  Hiện trạng bàn giao
                </h4>
                <div className="mt-3 space-y-4">
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Khu vực phòng/giường
                    </span>
                    <input
                      type="text"
                      className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm"
                      value={formData.areaCondition || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          areaCondition: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Tài sản và thiết bị
                    </span>
                    <input
                      type="text"
                      className="h-11 w-full rounded border border-neutral-300 bg-white px-3 text-sm"
                      value={formData.assetCondition || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          assetCondition: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Ghi chú
                    </span>
                    <textarea
                      className="min-h-[88px] w-full resize-y rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
                      value={formData.note || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, note: e.target.value })
                      }
                    />
                  </label>
                </div>
              </section>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 border-t border-neutral-200 pt-4 sm:flex-row sm:justify-end">
              <button
                className="border border-neutral-300 px-4 py-2.5 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
                onClick={() =>
                  handleAction(
                    () => updateHandover(selectedItem.maHopDong, formData),
                    "Cập nhật biên bản bàn giao thành công.",
                  )
                }
                disabled={actionBusy}
              >
                {actionBusy ? "Đang xử lý..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11. Yêu cầu trả phòng mới */}
      {activeModal === "createCheckoutRequest" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-bold">Khởi Tạo Yêu Cầu Trả Phòng</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  CCCD khách hàng báo trả
                </label>
                <input
                  type="text"
                  className="w-full border p-2 text-sm"
                  value={formData.cccd || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, cccd: e.target.value })
                  }
                />
              </div>
              {/* Lookup Customer by CCCD */}
              {formData.cccd && formData.cccd.trim().length >= 9 && (() => {
                const matched = contracts.find(
                  (c: any) =>
                    (c.cccd === formData.cccd.trim() || c.CCCD === formData.cccd.trim()) &&
                    c.trangThai === "Đang hoạt động"
                );
                if (matched) {
                  return (
                    <div className="bg-emerald-50 border border-emerald-200 rounded p-3 text-xs space-y-1 my-2">
                      <div className="flex items-center text-emerald-800 font-bold gap-1 mb-1">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Khách hàng: {matched.khachHang || matched.hoTen}
                      </div>
                      <div><span className="font-semibold text-neutral-600">Số điện thoại:</span> {matched.phone || matched.soDienThoai}</div>
                      <div><span className="font-semibold text-neutral-600">Hợp đồng:</span> {matched.maHopDong || matched.ma_hop_dong}</div>
                      <div><span className="font-semibold text-neutral-600">Phòng/Giường:</span> {matched.phongGiuong || "Chưa gán"}</div>
                    </div>
                  );
                } else {
                  return (
                    <div className="bg-red-50 border border-red-200 rounded p-3 text-xs space-y-1 my-2">
                      <div className="flex items-center text-red-800 font-bold gap-1 mb-1">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        Không tìm thấy hợp đồng đang hoạt động cho CCCD này!
                      </div>
                    </div>
                  );
                }
              })()}
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Ngày trả dự kiến
                </label>
                <input
                  type="date"
                  className="w-full border p-2 text-sm"
                  value={formData.ngayDkTra || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, ngayDkTra: e.target.value })
                  }
                />
                {formData.ngayDkTra && formData.ngayDkTra <= toInputDateString(new Date()) && (
                  <p className="text-red-500 text-xs mt-1 font-semibold">
                    ⚠️ Ngày trả phòng dự kiến phải lớn hơn ngày hiện tại!
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Lý do trả phòng
                </label>
                <textarea
                  className="w-full border p-2 text-sm h-16"
                  value={formData.lyDo || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, lyDo: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={() => {
                  const matchedContract = contracts.find(
                    (c: any) =>
                      (c.cccd === formData.cccd.trim() || c.CCCD === formData.cccd.trim()) &&
                      c.trangThai === "Đang hoạt động"
                  );
                  if (matchedContract && matchedContract.ngayBD) {
                    if (formData.ngayDkTra <= matchedContract.ngayBD) {
                      alert(`Lỗi: Ngày trả phòng dự kiến phải sau ngày bắt đầu dọn vào ở của hợp đồng (${format(new Date(matchedContract.ngayBD), "dd/MM/yyyy")}).`);
                      return;
                    }
                  }

                  handleAction(
                    () => createCheckoutRequest(formData),
                    "Đã tạo phiếu yêu cầu trả phòng.",
                  );
                }}
                disabled={
                  actionBusy ||
                  !formData.cccd ||
                  !formData.ngayDkTra ||
                  formData.ngayDkTra <= toInputDateString(new Date()) ||
                  !contracts.some(
                    (c: any) =>
                      (c.cccd === formData.cccd.trim() || c.CCCD === formData.cccd.trim()) &&
                      c.trangThai === "Đang hoạt động"
                  )
                }
              >
                Gửi yêu cầu trả phòng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 12. Ghi nhận tình trạng tài sản khi trả phòng (Quản lý) */}
      {activeModal === "recordCheckoutAssets" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-white border border-neutral-200 rounded-xl shadow-2xl p-6 space-y-6 transform transition-all scale-100">
            {/* Header */}
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-700 shadow-sm">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.3 0A2.25 2.25 0 017.5 6.076V19.5A2.25 2.25 0 009.75 21.75h9a2.25 2.25 0 002.25-2.25V6.076c0-1.03-.693-1.9-1.638-2.166m-1.138 0a2.25 2.25 0 01-2.25 2.25h-1.5a2.25 2.25 0 01-2.25-2.25m-.75 11.25l2.25 2.25 3.75-3.75" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-neutral-900 leading-tight">
                    Kiểm Tra Ghi Nhận Tài Sản Hao Hụt
                  </h3>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Ghi nhận hiện trạng, hư hỏng và tính chi phí khấu trừ trước khi trả phòng
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="text-neutral-400 hover:text-neutral-600 p-1.5 hover:bg-neutral-100 rounded-full transition cursor-pointer"
                onClick={() => {
                  setActiveModal(null);
                  setDamagesList([]);
                }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Input Form Group */}
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-100 space-y-4">
              <p className="text-xs font-bold text-neutral-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#172018]"></span>
                Thêm hư hỏng/mất mát tài sản
              </p>

              <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wide mb-1">
                    Tài sản bị hư hỏng/hao hụt
                  </label>
                  <select
                    className="w-full border border-neutral-300 rounded p-2 text-xs bg-white focus:ring-1 focus:ring-[#172018] outline-none"
                    value={formData.roomAssetId || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, roomAssetId: e.target.value })
                    }
                  >
                    <option value="">-- Chọn tài sản phòng --</option>
                    {roomAssets
                      .filter(
                        (ra: any) =>
                          selectedItem?.ma_phong &&
                          (ra.ma_phong === selectedItem.ma_phong ||
                            ra.MaPhong === selectedItem.ma_phong),
                      )
                      .map((ra: any) => {
                        const name = ra.ten_tai_san || ra.TenTaiSan || ra.ma_tai_san;
                        const catAsset = assets.find(
                          (a: any) => a.ma_tai_san === ra.ma_tai_san,
                        );
                        const price = catAsset
                          ? Number(catAsset.gia_tien_tai_san || catAsset.GiaTienTaiSan || 0)
                          : 0;
                        return (
                          <option
                            key={ra.stt_tai_san || ra.STTTaiSan}
                            value={ra.stt_tai_san || ra.STTTaiSan}
                          >
                            {name} (STT: {ra.stt_tai_san || ra.STTTaiSan}) - {price.toLocaleString()}đ
                          </option>
                        );
                      })}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wide mb-1">
                    Nội dung hư hỏng/lý do khấu trừ
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập lý do hư hỏng (e.g. Mất chìa khóa phòng)..."
                    className="w-full border border-neutral-300 rounded p-2 text-xs bg-white focus:ring-1 focus:ring-[#172018] outline-none"
                    value={formData.damageText || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, damageText: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  className="bg-neutral-900 text-white text-xs px-4 py-2 hover:bg-neutral-800 rounded font-semibold transition cursor-pointer flex items-center gap-1 shadow-sm"
                  onClick={() => {
                    if (!formData.roomAssetId) return;
                    const stt = Number(formData.roomAssetId);
                    const ra = roomAssets.find(
                      (x: any) => (x.stt_tai_san || x.STTTaiSan) === stt,
                    );
                    if (!ra) return;
                    const catAsset = assets.find(
                      (a: any) =>
                        a.ma_tai_san &&
                        ra.ma_tai_san &&
                        a.ma_tai_san === ra.ma_tai_san,
                    );
                    const cost = catAsset
                      ? Number(
                        catAsset.gia_tien_tai_san ||
                        catAsset.GiaTienTaiSan ||
                        0,
                      )
                      : 0;

                    setDamagesList([
                      ...damagesList,
                      {
                        sttTaiSan: stt,
                        maTaiSan: ra.ma_tai_san || ra.MaTaiSan,
                        content:
                          formData.damageText ||
                          `Hư hỏng ${catAsset?.ten_tai_san || "tài sản"}`,
                        cost: cost,
                        tenTaiSan: catAsset?.ten_tai_san || ra.ma_tai_san,
                      },
                    ]);
                    setFormData({
                      ...formData,
                      damageText: "",
                      roomAssetId: "",
                    });
                  }}
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Thêm dòng ghi nhận
                </button>
              </div>
            </div>

            {/* List */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-neutral-700 uppercase tracking-wider flex items-center gap-1.5">
                <span>Danh sách hao hụt ghi nhận</span>
                <span className="bg-red-50 text-red-700 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                  {damagesList.length}
                </span>
              </p>

              <div className="max-h-[220px] overflow-y-auto border border-neutral-200 rounded-lg bg-white shadow-sm">
                {damagesList.length === 0 ? (
                  <div className="text-center py-8 text-neutral-400 text-xs flex flex-col items-center justify-center gap-2">
                    <svg className="w-8 h-8 text-neutral-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                    </svg>
                    <span>Chưa có tài sản hao hụt nào được ghi nhận.</span>
                  </div>
                ) : (
                  <table className="w-full text-xs text-left text-neutral-600 border-collapse">
                    <thead className="text-[10px] text-neutral-700 uppercase bg-neutral-50 border-b border-neutral-200 sticky top-0">
                      <tr>
                        <th className="px-4 py-2.5 font-bold">Tài sản (STT)</th>
                        <th className="px-4 py-2.5 font-bold">Nội dung hư hỏng/Lý do</th>
                        <th className="px-4 py-2.5 font-bold text-right">Chi phí khấu trừ</th>
                        <th className="px-4 py-2.5 font-bold text-center w-12">Xóa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {damagesList.map((d: any, i: number) => (
                        <tr key={i} className="hover:bg-neutral-50 transition">
                          <td className="px-4 py-2.5 font-semibold text-neutral-800">
                            {d.tenTaiSan || d.maTaiSan} (STT: {d.sttTaiSan})
                          </td>
                          <td className="px-4 py-2.5 text-neutral-500">
                            {d.content}
                          </td>
                          <td className="px-4 py-2.5 font-bold text-red-600 text-right">
                            {formatCurrency(d.cost)}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <button
                              type="button"
                              className="text-neutral-400 hover:text-red-600 p-1 hover:bg-red-50 rounded transition cursor-pointer"
                              onClick={() => {
                                setDamagesList(damagesList.filter((_, idx) => idx !== i));
                              }}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex justify-center gap-3 pt-3 border-t">
              <button
                type="button"
                className="border border-neutral-300 px-5 py-2.5 rounded text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition cursor-pointer"
                onClick={() => {
                  setActiveModal(null);
                  setDamagesList([]);
                }}
              >
                Hủy
              </button>
              <button
                type="button"
                className="bg-neutral-900 text-white px-5 py-2.5 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                onClick={() =>
                  handleAction(
                    () =>
                      recordCheckoutAssets(selectedItem.ma_phieu_tp, {
                        damages: damagesList,
                        managerId: currentUser.id,
                      }),
                    "Đã lập phiếu hiện trạng tài sản.",
                  )
                }
                disabled={actionBusy}
              >
                Ghi nhận tình trạng tài sản
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 13. Lập bảng đối soát thanh lý trả phòng (Kế toán) */}
      {activeModal === "createCheckoutDiscrepancy" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-bold">
              {selectedItem?.trang_thai === "Chờ xác nhận bảng đối soát" ? "Cập Nhật Bảng Đối Soát Trả Phòng" : "Lập Bảng Đối Soát Trả Phòng"}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Tỷ lệ hoàn trả tiền đặt cọc
                </label>
                <select
                  className="w-full border p-2 text-sm"
                  value={formData.refundRate}
                  onChange={(e) =>
                    setFormData({ ...formData, refundRate: e.target.value })
                  }
                >
                  <option value="100">
                    Hoàn cọc 100% (Hết hạn HĐ đúng cam kết)
                  </option>
                  <option value="80">
                    Hoàn cọc 80% (Dừng thuê trước khi nhận phòng)
                  </option>
                  <option value="70">
                    Hoàn cọc 70% (Dừng thuê, HĐ trên 6 tháng)
                  </option>
                  <option value="50">
                    Hoàn cọc 50% (Dừng thuê, HĐ dưới 6 tháng)
                  </option>
                  <option value="0">
                    Không hoàn cọc (Vi phạm hợp đồng nặng)
                  </option>
                </select>
              </div>
              <div className="grid gap-2 grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Khấu trừ tiền phòng nợ
                  </label>
                  <input
                    type="number"
                    className="w-full border p-2 text-sm"
                    value={formData.rentDebt}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rentDebt: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Khấu trừ nợ tiền Điện
                  </label>
                  <input
                    type="number"
                    className="w-full border p-2 text-sm"
                    value={formData.electricityDebt}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        electricityDebt: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Khấu trừ nợ tiền Nước
                  </label>
                  <input
                    type="number"
                    className="w-full border p-2 text-sm"
                    value={formData.waterDebt}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        waterDebt: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Các khoản nợ dịch vụ khác
                  </label>
                  <input
                    type="number"
                    className="w-full border p-2 text-sm"
                    value={formData.otherDebt}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        otherDebt: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              {/* Penalty and Damages Section */}
              <div className="border-t pt-3 mt-3 space-y-2">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-neutral-600">
                    Phạt vi phạm hợp đồng (nếu có)
                  </label>
                  <input
                    type="number"
                    className="w-full border p-2 text-sm"
                    value={formData.penaltyDebt || 0}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        penaltyDebt: Number(e.target.value),
                      })
                    }
                  />
                </div>

                {formData.damages && formData.damages.length > 0 && (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase text-neutral-600">
                      Khấu trừ tiền đền bù tài sản (chỉnh sửa tùy mức độ hư
                      hỏng)
                    </label>
                    <div className="max-h-[140px] overflow-y-auto space-y-2 border p-2 bg-neutral-50 rounded">
                      {formData.damages.map((d: any, idx: number) => {
                        const name =
                          d.ten_tai_san || `Tài sản #${d.stt_tai_san}`;
                        return (
                          <div
                            key={idx}
                            className="flex gap-2 items-center justify-between text-xs border-b pb-1 last:border-0 last:pb-0"
                          >
                            <span
                              className="flex-1 text-neutral-700 truncate"
                              title={`${name}: ${d.noi_dung_hu_hong}`}
                            >
                              {name} ({d.noi_dung_hu_hong})
                            </span>
                            <input
                              type="number"
                              className="border p-1 w-24 text-right"
                              value={
                                d.so_tien_khau_tru || d.so_tien_khau_trung || 0
                              }
                              onChange={(e) => {
                                const updatedDamages = [...formData.damages];
                                updatedDamages[idx].so_tien_khau_tru = Number(
                                  e.target.value,
                                );
                                updatedDamages[idx].so_tien_khau_trung = Number(
                                  e.target.value,
                                );
                                setFormData({
                                  ...formData,
                                  damages: updatedDamages,
                                });
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={() =>
                  handleAction(
                    () =>
                      createCheckoutDiscrepancy(
                        selectedItem.ma_phieu_tp,
                        formData,
                      ),
                    selectedItem?.trang_thai === "Chờ xác nhận bảng đối soát"
                      ? "Đã cập nhật bảng đối soát quyết toán."
                      : "Đã tạo bảng đối soát quyết toán.",
                  )
                }
                disabled={actionBusy}
              >
                {selectedItem?.trang_thai === "Chờ xác nhận bảng đối soát" ? "Cập nhật đối soát" : "Xác nhận lập đối soát"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 14. Xác nhận thanh toán hoàn cọc/thu thêm (Kế toán) */}
      {activeModal === "payCheckoutSettlement" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-bold">
              Thanh Toán Quyết Toán Trả Phòng
            </h3>
            <div>
              <p className="text-sm">
                Phiếu trả phòng:{" "}
                <span className="font-semibold">
                  {selectedItem?.ma_phieu_tp}
                </span>
              </p>
              <p className="text-sm font-semibold text-emerald-800">
                Mức chênh lệch đối soát:{" "}
                {selectedItem?.soTienChenhLech >= 0
                  ? `Hoàn lại cho khách: ${formatCurrency(selectedItem?.soTienChenhLech)}`
                  : `Khách cần đóng thêm: ${formatCurrency(Math.abs(selectedItem?.soTienChenhLech))}`}
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Phương thức giao dịch
                </label>
                <select
                  className="w-full border p-2 text-sm"
                  value={formData.method}
                  onChange={(e) =>
                    setFormData({ ...formData, method: e.target.value })
                  }
                >
                  <option value="Banking">Banking chuyển khoản</option>
                  <option value="Tiền mặt">Tiền mặt tại quầy</option>
                </select>
              </div>
              {formData.method === "Banking" ? (
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Minh chứng giao dịch (Ảnh hóa đơn)
                  </label>
                  <div className="flex gap-2 items-center">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        className="w-full border border-neutral-300 p-2 pr-10 text-sm bg-white focus:outline-none rounded-sm"
                        placeholder="Đường dẫn ảnh minh chứng..."
                        value={formData.evidence || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, evidence: e.target.value })
                        }
                      />
                      <span className="absolute right-3 top-2.5 text-neutral-400 pointer-events-none">📎</span>
                    </div>
                    <label className="bg-neutral-900 text-white hover:bg-neutral-800 text-xs font-bold px-3 py-2.5 rounded cursor-pointer shrink-0 transition">
                      {uploading ? "Đang tải..." : "Tải ảnh lên"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;

                          setUploading(true);
                          const buckets = ["minh_chung_thanh_toan", "banking_bills", "banking-bills", "bills", "images"];
                          let success = false;
                          let finalUrl = "";
                          let lastErrorMsg = "";

                          for (const bucket of buckets) {
                            try {
                              const res = await uploadBillFile(file, bucket);
                              if (res && (res.filePath || res.publicUrl)) {
                                finalUrl = res.filePath || res.publicUrl;
                                success = true;
                                break;
                              }
                            } catch (err: any) {
                              lastErrorMsg = err.message || String(err);
                            }
                          }

                          setUploading(false);

                          if (success) {
                            setFormData((prev: any) => ({ ...prev, evidence: finalUrl }));
                            alert("Tải lên minh chứng thành công!");
                          } else {
                            alert(
                              `Không thể tải ảnh lên bất kỳ bucket nào.\nChi tiết lỗi: ${lastErrorMsg}`
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Minh chứng giao dịch (Ghi chú tiền mặt)
                  </label>
                  <input
                    type="text"
                    className="w-full border p-2 text-sm bg-white rounded-sm focus:outline-none"
                    placeholder="Nhập ghi chú giao dịch..."
                    value={formData.evidence || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, evidence: e.target.value })
                    }
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-emerald-700 text-white px-4 py-2 text-sm font-semibold hover:bg-emerald-800"
                onClick={() =>
                  handleAction(
                    () =>
                      payCheckoutSettlement(selectedItem.ma_phieu_tp, formData),
                    "Đã xác nhận giao dịch thanh toán trả phòng.",
                  )
                }
                disabled={actionBusy}
              >
                Xác nhận thanh toán hoàn tất
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 14b. Lập Biên Bản Trả Phòng (Quản lý) */}
      {activeModal === "createCheckoutProtocol" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-bold">
              Lập Biên Bản Trả Phòng
            </h3>
            <div>
              <p className="text-sm">
                Phiếu trả phòng:{" "}
                <span className="font-semibold">
                  {selectedItem?.ma_phieu_tp}
                </span>
              </p>
              <p className="text-sm">
                Hợp đồng liên quan:{" "}
                <span className="font-semibold">
                  {selectedItem?.ma_hop_dong}
                </span>
              </p>
              <p className="text-sm">
                Khách hàng:{" "}
                <span className="font-semibold">
                  {selectedItem?.hoTen}
                </span>
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Số lượng chìa khóa thu hồi
                </label>
                <input
                  type="number"
                  min={0}
                  className="w-full border p-2 text-sm bg-white rounded focus:outline-none"
                  value={formData.soChiaKhoaThuHoi}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      soChiaKhoaThuHoi: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Số lượng thẻ từ/thẻ ra vào thu hồi
                </label>
                <input
                  type="number"
                  min={0}
                  className="w-full border p-2 text-sm bg-white rounded focus:outline-none"
                  value={formData.soTheThuHoi}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      soTheThuHoi: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={() =>
                  handleAction(
                    () =>
                      closeCheckoutRequest(selectedItem.ma_phieu_tp, {
                        soChiaKhoaThuHoi: formData.soChiaKhoaThuHoi,
                        soTheThuHoi: formData.soTheThuHoi,
                      }),
                    "Lập biên bản trả phòng thành công. Trạng thái phiếu trả phòng, hợp đồng, cọc và phòng/giường đã được cập nhật.",
                  )
                }
                disabled={actionBusy}
              >
                Xác nhận lập biên bản
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 15. Báo trì phòng/giường (Quản lý) */}
      {activeModal === "updateRoomMaintenance" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-bold">
              Cập Nhật Trạng Thái Phòng / Giường
            </h3>
            <div className="space-y-3">
              <div className="grid gap-2 grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Mã Phòng
                  </label>
                  <input
                    type="text"
                    disabled={true}
                    className="w-full border p-2 text-sm bg-neutral-100 cursor-not-allowed text-neutral-500"
                    placeholder="ví dụ: P203"
                    value={formData.maPhong || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, maPhong: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    Số thứ tự Giường (nếu có)
                  </label>
                  <input
                    type="number"
                    disabled={true}
                    className="w-full border p-2 text-sm bg-neutral-100 cursor-not-allowed text-neutral-500"
                    placeholder="để trống nếu bảo trì cả phòng"
                    value={formData.sttGiuong || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sttGiuong: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Trạng thái cập nhật
                </label>
                <select
                  className="w-full border p-2 text-sm"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  <option value="Bảo trì">Bảo trì sửa chữa</option>
                  <option value="Trống">Sẵn sàng sử dụng (Trống)</option>
                </select>
              </div>
              {formData.status === "Bảo trì" && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Lý do bảo trì
                    </label>
                    <input
                      type="text"
                      className="w-full border p-2 text-sm"
                      value={formData.reason || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, reason: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      Ngày dự kiến hoàn thành bảo trì
                    </label>
                    <input
                      type="date"
                      className="w-full border p-2 text-sm"
                      value={formData.endDate || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, endDate: e.target.value })
                      }
                    />
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-neutral-900 text-white px-4 py-2 text-sm font-semibold hover:bg-neutral-800"
                onClick={() => {
                  if (formData.status === "Bảo trì") {
                    if (!formData.endDate) {
                      alert("Vui lòng nhập ngày dự kiến hoàn thành bảo trì.");
                      return;
                    }
                    const selectedDate = new Date(formData.endDate);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    if (selectedDate <= today) {
                      alert("Ngày hoàn thành bảo trì phải lớn hơn ngày hôm nay.");
                      return;
                    }
                  }
                  handleAction(
                    () => updateRoomMaintenance(formData.maPhong, formData),
                    "Đã cập nhật trạng thái hoạt động của phòng/giường.",
                  );
                }}
                disabled={actionBusy}
              >
                Cập nhật
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 16. Báo cáo hủy lập hợp đồng (Kế toán) */}
      {activeModal === "createRefundReport" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-neutral-300 rounded shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-bold text-red-700">
              Lập Báo Cáo Hủy Lập Hợp Đồng
            </h3>
            <div>
              <p className="text-sm">
                Phiếu cọc:{" "}
                <span className="font-semibold">
                  {selectedItem?.ma_phieu_dc}
                </span>
              </p>
              <p className="text-sm">
                Tiền cọc gốc:{" "}
                <span className="font-semibold">
                  {formatCurrency(selectedItem?.so_tien_coc)}
                </span>
              </p>
              <p className="text-sm">
                Số tiền hoàn lại (80%):{" "}
                <span className="font-semibold text-red-600">
                  {formatCurrency((selectedItem?.so_tien_coc || 0) * 0.8)}
                </span>
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Phương thức hoàn tiền
                </label>
                <select
                  className="w-full border p-2 text-sm"
                  value={formData.phuongThucThanhToan}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      phuongThucThanhToan: e.target.value,
                    })
                  }
                >
                  <option value="Banking">Chuyển khoản Banking</option>
                  <option value="Tiền mặt">Trả tiền mặt trực tiếp</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Lý do hủy hợp đồng
                </label>
                <textarea
                  className="w-full border p-2 text-sm h-20 resize-none"
                  value={formData.lyDoHuy || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, lyDoHuy: e.target.value })
                  }
                  placeholder="Nhập lý do chi tiết..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                className="border px-4 py-2 text-sm hover:bg-neutral-50"
                onClick={() => setActiveModal(null)}
              >
                Hủy
              </button>
              <button
                className="bg-red-700 text-white px-4 py-2 text-sm font-semibold hover:bg-red-800"
                onClick={() =>
                  handleAction(
                    () =>
                      createRefundReport(selectedItem.ma_phieu_dc, formData),
                    "Đã lập báo cáo hủy và hoàn 80% cọc thành công.",
                  )
                }
                disabled={actionBusy}
              >
                Xác nhận hoàn cọc 80%
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 17. Xem chi tiết thông tin chung */}
      {activeModal === "viewDetails" && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white border border-[#d8ded4] rounded-xl p-6 shadow-xl text-gray-900 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-4 mb-4">
              <h3 className="text-xl font-bold text-[#172018]">
                {isEditingReg 
                  ? "Cập nhật phiếu đăng ký" 
                  : selectedItem.ma_lich 
                    ? "Chi tiết lịch hẹn xem phòng" 
                    : selectedItem.ma_phieu_dc && !selectedItem.maHopDong
                      ? "Chi tiết phiếu đặt cọc" 
                      : selectedItem.maHopDong 
                        ? "Chi tiết hợp đồng thuê" 
                        : selectedItem.ma_phieu_tp 
                          ? "Chi tiết yêu cầu trả phòng" 
                          : "Chi tiết phiếu đăng ký"}
              </h3>
              <button
                onClick={() => {
                  setActiveModal(null);
                  setSelectedItem(null);
                  setIsEditingStatus(false);
                }}
                className="text-neutral-400 hover:text-neutral-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {/* Registration Details */}
              {selectedItem.ma_phieu_dk && !selectedItem.ma_lich && (
                <div className="col-span-1 md:col-span-2 space-y-6">
                  {/* Section 1: Thông tin chung (Chỉ đọc) */}
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                    <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
                      Thông tin chung & Khách hàng
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
                          Mã phiếu đăng ký
                        </span>
                        <span className="font-mono font-bold text-neutral-800">{selectedItem.ma_phieu_dk}</span>
                      </div>
                      <div>
                        <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
                          Ngày lập
                        </span>
                        <span className="font-semibold text-neutral-800">{formatDisplayDate(selectedItem.ngay_lap)}</span>
                      </div>
                      <div>
                        <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
                          Trạng thái
                        </span>
                        <div>
                          {isEditingReg ? (
                            <select
                              className="border border-neutral-300 p-1 text-sm bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              value={editRegData.trangThai || "Chờ xử lý"}
                              onChange={(e) =>
                                setEditRegData({
                                  ...editRegData,
                                  trangThai: e.target.value,
                                })
                              }
                            >
                              <option value="Chờ xử lý">Chờ xử lý</option>
                              <option value="Hủy">Hủy</option>
                            </select>
                          ) : (
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${selectedItem.trang_thai === "Chờ xử lý"
                                ? "bg-amber-100 text-amber-800"
                                : selectedItem.trang_thai === "Đang đặt cọc"
                                  ? "bg-blue-100 text-blue-800"
                                  : selectedItem.trang_thai === "Hoàn tất" || selectedItem.trang_thai === "Thành công"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                              }`}>
                              {selectedItem.trang_thai}
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                        <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
                          Họ và tên khách hàng
                        </span>
                        <span className="font-bold text-neutral-800">{selectedItem.hoTen}</span>
                      </div>
                      <div>
                        <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
                          Số CCCD
                        </span>
                        <span className="font-semibold text-neutral-800">{selectedItem.cccd}</span>
                      </div>
                                            <div>
                        <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
                          Giới tính
                        </span>
                        <span className="font-semibold text-neutral-800">
                          {selectedItem.gioi_tinh || selectedItem.gioiTinh || "Nam/Nữ"}
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
                          Email
                        </span>
                        {isEditingReg ? (
                          <input
                            type="email"
                            className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                            value={editRegData.email || ""}
                            onChange={(e) =>
                              setEditRegData({
                                ...editRegData,
                                email: e.target.value,
                              })
                            }
                            placeholder="example@gmail.com"
                          />
                        ) : (
                          <span className="font-semibold text-neutral-800">{selectedItem.email || "Chưa cập nhật"}</span>
                        )}
                      </div>
                      <div>
                        <span className="block text-xs font-semibold text-neutral-500 mb-0.5">
                          Ngày sinh
                        </span>
                        {isEditingReg ? (
                          <input
                            type="date"
                            className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                            value={editRegData.ngaySinh || ""}
                            onChange={(e) =>
                              setEditRegData({
                                ...editRegData,
                                ngaySinh: e.target.value,
                              })
                            }
                          />
                        ) : (
                          <span className="font-semibold text-neutral-800">
                            {selectedItem.ngay_sinh ? formatDisplayDate(selectedItem.ngay_sinh) : "Chưa cập nhật"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Yêu cầu đăng ký thuê */}
                  <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm space-y-4">
                    <h4 className="text-xs font-bold text-[#172018] uppercase tracking-wider border-b pb-2">
                      Nhu cầu & Thông tin thuê phòng
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      {/* Số điện thoại */}
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-neutral-600 uppercase">
                          Số điện thoại liên lạc <span className="text-red-500">{isEditingReg && "*"}</span>
                        </label>
                        {isEditingReg ? (
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                            value={editRegData.soDienThoai || ""}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              setEditRegData({ ...editRegData, soDienThoai: val });
                            }}
                            maxLength={10}
                            placeholder="Nhập 10 chữ số..."
                          />
                        ) : (
                          <span className="font-semibold text-neutral-800">{selectedItem.soDienThoai}</span>
                        )}
                      </div>

                      {/* Hình thức đặt */}
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-neutral-600 uppercase">
                          Hình thức đặt
                        </label>
                        {isEditingReg ? (
                          <select
                            className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                            value={editRegData.hinhThucDatPhong || "Đặt giường"}
                            onChange={(e) =>
                              setEditRegData({
                                ...editRegData,
                                hinhThucDatPhong: e.target.value,
                              })
                            }
                          >
                            <option value="Đặt giường">Đặt giường (ở ghép)</option>
                            <option value="Đặt phòng">Đặt phòng (nguyên phòng)</option>
                          </select>
                        ) : (
                          <span className="font-semibold text-neutral-800">{selectedItem.hinh_thuc_dat_phong}</span>
                        )}
                      </div>

                      {/* Khu vực mong muốn */}
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-neutral-600 uppercase">
                          Khu vực mong muốn
                        </label>
                        {isEditingReg ? (
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                            value={editRegData.khuVucMongMuon || ""}
                            onChange={(e) =>
                              setEditRegData({
                                ...editRegData,
                                khuVucMongMuon: e.target.value,
                              })
                            }
                            placeholder="Nhập quận/huyện..."
                          />
                        ) : (
                          <span className="font-semibold text-neutral-800">
                            {selectedItem.khu_vuc_mong_muon || "Chưa chọn"}
                          </span>
                        )}
                      </div>

                      {/* Mức giá mong muốn */}
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-neutral-600 uppercase">
                          Mức giá mong muốn
                        </label>
                        {isEditingReg ? (
                          <div className="relative">
                            <input
                              type="text"
                              className="w-full border border-neutral-300 rounded-lg p-2 pr-10 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                              value={editRegData.mucGia !== undefined ? editRegData.mucGia : ""}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, "");
                                setEditRegData({
                                  ...editRegData,
                                  mucGia: val ? Number(val) : "",
                                });
                              }}
                              placeholder="Nhập mức giá..."
                            />
                            <span className="absolute right-3 top-2.5 text-xs text-neutral-400 font-semibold">VND</span>
                          </div>
                        ) : (
                          <span className="font-semibold text-neutral-800">
                            {formatCurrency(selectedItem.muc_gia)}
                          </span>
                        )}
                      </div>

                      {/* Thời gian thuê */}
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-neutral-600 uppercase">
                          Thời gian thuê (Tháng) <span className="text-red-500">{isEditingReg && "*"}</span>
                        </label>
                        {isEditingReg ? (
                          <input
                            type="text"
                            className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                            value={editRegData.thoiGianThue !== undefined ? editRegData.thoiGianThue : ""}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              setEditRegData({
                                ...editRegData,
                                thoiGianThue: val ? Number(val) : "",
                              });
                            }}
                            placeholder="Ví dụ: 6, 12 tháng"
                          />
                        ) : (
                          <span className="font-semibold text-neutral-800">
                            {selectedItem.thoi_gian_thue} tháng
                          </span>
                        )}
                      </div>

                                            {/* Ngày dự kiến vào */}
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-neutral-600 uppercase">
                          Ngày dự kiến dọn vào <span className="text-red-500">{isEditingReg && "*"}</span>
                        </label>
                        {isEditingReg ? (
                          <input
                            type="date"
                            className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                            value={editRegData.ngayDuKienVaoO || ""}
                            onChange={(e) =>
                              setEditRegData({
                                ...editRegData,
                                ngayDuKienVaoO: e.target.value,
                              })
                            }
                          />
                        ) : (
                          <span className="font-semibold text-neutral-800">
                            {formatDisplayDate(selectedItem.ngay_du_kien_vao_o)}
                          </span>
                        )}
                      </div>

                      {/* Số lượng khách ở */}
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-neutral-600 uppercase">
                          Số lượng khách ở <span className="text-red-500">{isEditingReg && "*"}</span>
                        </label>
                        {isEditingReg ? (
                          <input
                            type="number"
                            className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white"
                            value={editRegData.soLuong !== undefined ? editRegData.soLuong : 1}
                            onChange={(e) => {
                              const val = Math.max(1, Number(e.target.value));
                              setEditRegData({
                                ...editRegData,
                                soLuong: val,
                              });
                            }}
                            min={1}
                          />
                        ) : (
                          <span className="font-semibold text-neutral-800">
                            {selectedItem.so_luong || 1} người
                          </span>
                        )}
                      </div>

                      {/* Tiêu chí khác */}
                      <div className="col-span-1 md:col-span-2 space-y-1">
                        <label className="block text-xs font-bold text-neutral-600 uppercase">
                          Yêu cầu / Tiêu chí khác
                        </label>
                        {isEditingReg ? (
                          <textarea
                            className="w-full border border-neutral-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition bg-white h-20 resize-none"
                            value={editRegData.tieuChiKhac || ""}
                            onChange={(e) =>
                              setEditRegData({
                                ...editRegData,
                                tieuChiKhac: e.target.value,
                              })
                            }
                            placeholder="Mô tả tiêu chí phòng mong muốn..."
                          />
                        ) : (
                          <div className="bg-neutral-50 p-2.5 rounded-lg border border-neutral-100 text-neutral-700 min-h-[50px]">
                            {selectedItem.tieu_chi_khac || "Không có yêu cầu đặc biệt"}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {/* Schedule Details */}
              {selectedItem.ma_lich && (
                <>
                  <div className="col-span-1 md:col-span-2 border-b pb-1 mb-1 mt-2">
                    <h4 className="font-bold text-[#172018] text-base">Thông tin cơ bản của khách hàng</h4>
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Khách hàng:
                    </span>{" "}
                    {selectedItem.hoTen || selectedItem.khachHang || "Chưa rõ"}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số điện thoại:
                    </span>{" "}
                    {selectedItem.soDienThoai || selectedItem.so_dien_thoai || selectedItem.phone || "Chưa rõ"}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số CCCD:
                    </span>{" "}
                    {selectedItem.cccd || "Chưa rõ"}
                  </div>

                  <div className="col-span-1 md:col-span-2 border-b pb-1 mb-1 mt-4">
                    <h4 className="font-bold text-[#172018] text-base">Thông tin lịch hẹn</h4>
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã lịch hẹn:
                    </span>{" "}
                    {selectedItem.ma_lich}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã phiếu đăng ký liên quan:
                    </span>{" "}
                    {selectedItem.ma_phieu_dk}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Ngày giờ hẹn:
                    </span>{" "}
                    {selectedItem.ngay_hen ? new Date(selectedItem.ngay_hen).toLocaleString("vi-VN") : "Chưa rõ"}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Trạng thái lịch hẹn:
                    </span>{" "}
                    <span className={`font-semibold ${selectedItem.trang_thai === "Thành công" ? "text-green-600" :
                      selectedItem.trang_thai === "Hủy" ? "text-red-600" : "text-blue-600"
                      }`}>
                      {selectedItem.trang_thai}
                    </span>
                  </div>

                  <div className="col-span-1 md:col-span-2 border-b pb-1 mb-1 mt-4">
                    <h4 className="font-bold text-[#172018] text-base">Chi tiết xem phòng</h4>
                  </div>
                  <div className="col-span-1 md:col-span-2">
                    <span className="font-semibold text-neutral-500">
                      Danh sách các phòng/giường lên lịch dẫn đi xem:
                    </span>{" "}
                    {Array.isArray(selectedItem.rooms)
                      ? selectedItem.rooms.join(", ")
                      : selectedItem.rooms || "Chưa rõ"}
                  </div>
                  {selectedItem.trang_thai === "Thành công" && (
                    <div className="col-span-1 md:col-span-2 mt-2 bg-green-50 border border-green-200 rounded p-3">
                      <span className="font-semibold text-green-700">
                        Phòng/giường mà khách hàng đã chốt:
                      </span>{" "}
                      <strong className="text-green-800 text-sm">
                        {Array.isArray(selectedItem.chotRooms) && selectedItem.chotRooms.length > 0
                          ? selectedItem.chotRooms.join(", ")
                          : Array.isArray(selectedItem.rooms)
                            ? selectedItem.rooms.join(", ")
                            : selectedItem.rooms || "Chưa rõ"}
                      </strong>
                    </div>
                  )}
                </>
              )}
              {/* Deposit Details */}
              {selectedItem.ma_phieu_dc && (
                <>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã phiếu đặt cọc:
                    </span>{" "}
                    {selectedItem.ma_phieu_dc}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Khách hàng:
                    </span>{" "}
                    {selectedItem.hoTen || selectedItem.khachHang}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số điện thoại:
                    </span>{" "}
                    {selectedItem.soDienThoai || selectedItem.phone}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số tiền đặt cọc:
                    </span>{" "}
                    {formatCurrency(selectedItem.so_tien_coc)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Hạn thanh toán:
                    </span>{" "}
                    {formatDisplayDateTime(selectedItem.han_thanh_toan)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Ngày nhận phòng:
                    </span>{" "}
                    {formatDisplayDate(selectedItem.ngay_nhan_phong)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Trạng thái:
                    </span>{" "}
                    {selectedItem.trang_thai}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Phòng đã chọn:
                    </span>{" "}
                    {Array.isArray(selectedItem.rooms)
                      ? selectedItem.rooms.join(", ")
                      : selectedItem.rooms || "Chưa chọn"}
                  </div>
                  {selectedItem.beds && (
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Giường đã chọn:
                      </span>{" "}
                      {Array.isArray(selectedItem.beds)
                        ? selectedItem.beds.join(", ")
                        : selectedItem.beds}
                    </div>
                  )}
                  {selectedItem.phuong_thuc_thanh_toan && (
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Phương thức TT:
                      </span>{" "}
                      {selectedItem.phuong_thuc_thanh_toan}
                    </div>
                  )}
                  {selectedItem.anh_bill && (
                    <div className="col-span-1 md:col-span-2 mt-3 p-3 bg-neutral-50 border border-neutral-200 rounded">
                      <span className="font-semibold text-neutral-600 block mb-1">
                        Minh chứng giao dịch:
                      </span>
                      <a
                        href={selectedItem.anh_bill}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block border border-blue-300 rounded overflow-hidden hover:opacity-90 max-w-[240px] bg-white shadow-sm"
                      >
                        <img
                          src={selectedItem.anh_bill}
                          alt="Minh chứng chuyển khoản"
                          className="max-w-full h-auto object-cover max-h-48"
                          onError={(e) => {
                            (e.target as any).src = "https://placehold.co/240x180?text=Lỗi+tải+ảnh";
                          }}
                        />
                      </a>
                      <p className="text-[10px] text-neutral-400 mt-1">
                        * Nhấp vào ảnh để xem hình lớn trong tab mới
                      </p>
                    </div>
                  )}
                </>
              )}
              {/* Contract Details */}
              {selectedItem.maHopDong && (
                <>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã hợp đồng:
                    </span>{" "}
                    {selectedItem.maHopDong}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Khách hàng:
                    </span>{" "}
                    {selectedItem.khachHang || selectedItem.hoTen}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số điện thoại:
                    </span>{" "}
                    {selectedItem.soDienThoai || selectedItem.phone}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số CCCD:
                    </span>{" "}
                    {selectedItem.cccd}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số lượng người ở:
                    </span>{" "}
                    {selectedContractMemberCount(selectedItem)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Ngày bắt đầu:
                    </span>{" "}
                    {formatDisplayDate(selectedItem.ngayBD)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Ngày kết thúc:
                    </span>{" "}
                    {formatDisplayDate(selectedItem.ngayKT)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Thời hạn thuê:
                    </span>{" "}
                    {selectedItem.soThangThue} tháng
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Tiền thuê/tháng:
                    </span>{" "}
                    {formatCurrency(selectedItem.tienThuePhongGiuong)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Phòng/Giường thuê:
                    </span>{" "}
                    {selectedItem.phongGiuong}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Trạng thái hợp đồng:
                    </span>{" "}
                    {selectedItem.trangThai}
                  </div>
                  <div className="col-span-2">
                    <span className="font-semibold text-neutral-500">
                      Thành viên ở cùng:
                    </span>{" "}
                    {selectedContractMembers(selectedItem).length
                      ? selectedContractMembers(selectedItem).join(", ")
                      : "Không có"}
                  </div>
                </>
              )}
              {/* Checkout Details */}
              {selectedItem.ma_phieu_tp && (
                <>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã phiếu trả phòng:
                    </span>{" "}
                    {selectedItem.ma_phieu_tp}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã hợp đồng:
                    </span>{" "}
                    {selectedItem.ma_hop_dong || selectedItem.maHopDong}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Khách hàng:
                    </span>{" "}
                    {selectedItem.hoTen || selectedItem.khachHang}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Ngày đăng ký trả:
                    </span>{" "}
                    {formatDisplayDate(selectedItem.ngay_dk_tra)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Ngày trả thực tế:
                    </span>{" "}
                    {selectedItem.ngay_tra_thuc_te &&
                      selectedItem.ngay_tra_thuc_te !== "Chưa bàn giao"
                      ? formatDisplayDate(selectedItem.ngay_tra_thuc_te)
                      : "Chưa bàn giao"}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Lý do trả phòng:
                    </span>{" "}
                    {selectedItem.ly_do || selectedItem.lyDo}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Trạng thái:
                    </span>{" "}
                    {selectedItem.trang_thai || selectedItem.trangThai}
                  </div>
                  {/* Damages List Display */}
                  {selectedItem.damages && selectedItem.damages.length > 0 && (
                    <div className="col-span-2 border-t pt-3 mt-3">
                      <span className="font-bold text-xs block mb-2 text-neutral-700 uppercase">
                        Danh sách tài sản hao hụt/hư hỏng:
                      </span>
                      <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                        {selectedItem.damages.map((d: any, idx: number) => (
                          <div
                            key={idx}
                            className="flex justify-between items-center bg-red-50 border border-red-100 rounded p-2 text-xs"
                          >
                            <div>
                              <span className="font-semibold text-neutral-800">
                                {d.ten_tai_san || `Tài sản #${d.stt_tai_san}`}
                              </span>
                              :{" "}
                              <span className="text-neutral-600">
                                {d.noi_dung_hu_hong}
                              </span>
                            </div>
                            <span className="font-bold text-red-600">
                              Khấu trừ: {formatCurrency(d.so_tien_khau_tru)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Discrepancy Sheet Display */}
                  {selectedItem.maDoiSoat && (
                    <div className="col-span-2 border-t pt-3 mt-3 space-y-2">
                      <span className="font-bold text-xs block mb-2 text-emerald-800 uppercase">
                        Thông tin Bảng đối soát quyết toán:
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-xs bg-emerald-50/50 border border-emerald-100 rounded p-3">
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Mã bảng đối soát:
                          </span>{" "}
                          {selectedItem.maDoiSoat}
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Trạng thái đối soát:
                          </span>{" "}
                          <span className="font-bold text-emerald-700">
                            {selectedItem.trangThaiDoiSoat}
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Tỷ lệ hoàn cọc:
                          </span>{" "}
                          {selectedItem.ty_le_hoan_coc != null
                            ? selectedItem.ty_le_hoan_coc <= 1.01
                              ? selectedItem.ty_le_hoan_coc * 100
                              : selectedItem.ty_le_hoan_coc
                            : 0}
                          %
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Tiền cọc được nhận:
                          </span>{" "}
                          {formatCurrency(selectedItem.tien_coc_duoc_nhan)}
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Khấu trừ nợ tiền phòng:
                          </span>{" "}
                          {formatCurrency(selectedItem.tien_thue_no)}
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Khấu trừ nợ tiền điện:
                          </span>{" "}
                          {formatCurrency(selectedItem.tien_dien_no)}
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Khấu trừ nợ tiền nước:
                          </span>{" "}
                          {formatCurrency(selectedItem.tien_nuoc_no)}
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Khấu trừ nợ dịch vụ khác:
                          </span>{" "}
                          {formatCurrency(selectedItem.tong_tien_dv_no)}
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Khấu trừ đền bù tài sản:
                          </span>{" "}
                          {formatCurrency(selectedItem.chi_phi_hu_hong)}
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-500">
                            Phạt vi phạm hợp đồng:
                          </span>{" "}
                          {formatCurrency(
                            selectedItem.tong_tien_phat_do_vi_pham,
                          )}
                        </div>
                        {selectedItem.phuongThucThanhToan && (
                          <div className="col-span-2 border-t pt-2 mt-1">
                            <span className="font-semibold text-neutral-500">
                              Phương thức thanh toán đối soát:
                            </span>{" "}
                            <span className="font-bold text-neutral-800">
                              {selectedItem.phuongThucThanhToan}
                            </span>
                          </div>
                        )}
                        <div className="col-span-2 border-t pt-2 mt-1 flex justify-between font-bold text-neutral-800 text-sm">
                          <span>Số tiền thanh toán cuối cùng:</span>
                          <span
                            className={
                              Number(
                                selectedItem.so_tien_chenh_lech ||
                                selectedItem.soTienChenhLech,
                              ) >= 0
                                ? "text-emerald-600"
                                : "text-red-600"
                            }
                          >
                            {Number(
                              selectedItem.so_tien_chenh_lech ||
                              selectedItem.soTienChenhLech,
                            ) >= 0
                              ? "Hoàn cọc cho khách: "
                              : "Thu thêm của khách: "}
                            {formatCurrency(
                              Math.abs(
                                Number(
                                  selectedItem.so_tien_chenh_lech ||
                                  selectedItem.soTienChenhLech,
                                ),
                              ),
                            )}
                          </span>
                        </div>
                      </div>
                      {selectedItem.phuongThucThanhToan === "Banking" && selectedItem.minhChungTraTien && (
                        <div className="border-t pt-3 mt-2">
                          <span className="font-bold text-xs block mb-2 text-neutral-700 uppercase">
                            Minh chứng giao dịch Banking:
                          </span>
                          {selectedItem.minhChungTraTien.startsWith("http") || selectedItem.minhChungTraTien.includes("/") ? (
                            <div>
                              <a
                                href={selectedItem.minhChungTraTien}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block border border-emerald-300 rounded overflow-hidden hover:opacity-90 max-w-[240px] bg-white shadow-sm"
                              >
                                <img
                                  src={selectedItem.minhChungTraTien}
                                  alt="Minh chứng chuyển khoản quyết toán"
                                  className="max-w-full h-auto object-cover max-h-48"
                                  onError={(e) => {
                                    (e.target as any).src = "https://placehold.co/240x180?text=Lỗi+tải+ảnh";
                                  }}
                                />
                              </a>
                              <p className="text-[10px] text-neutral-400 mt-1">
                                * Nhấp vào ảnh để xem hình lớn trong tab mới
                              </p>
                            </div>
                          ) : (
                            <div className="bg-neutral-50 border border-neutral-200 rounded p-2 text-xs font-mono text-neutral-700">
                              {selectedItem.minhChungTraTien}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
              {/* Refund Report Details */}
              {selectedItem.ma_phieu_huy && (
                <>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã phiếu hủy hợp đồng:
                    </span>{" "}
                    {selectedItem.ma_phieu_huy}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã phiếu đặt cọc:
                    </span>{" "}
                    {selectedItem.ma_phieu_dc}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Khách hàng:
                    </span>{" "}
                    {selectedItem.hoTenKhachHang || selectedItem.khachHang}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số tiền cọc gốc:
                    </span>{" "}
                    {formatCurrency(selectedItem.soTienCoc)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số tiền hoàn lại (80%):
                    </span>{" "}
                    {formatCurrency(selectedItem.so_tien_hoan_lai)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Lý do hủy:
                    </span>{" "}
                    {selectedItem.ly_do_huy}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Ngày lập báo cáo:
                    </span>{" "}
                    {formatDisplayDate(selectedItem.ngay_lap)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Phương thức hoàn tiền:
                    </span>{" "}
                    {selectedItem.phuong_thuc_thanh_toan}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Kế toán lập:
                    </span>{" "}
                    {selectedItem.hoTenKeToan || selectedItem.ma_nv_ke_toan}
                  </div>
                </>
              )}
              {/* User Details */}
              {selectedItem.ma_nd && (
                <>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã người dùng:
                    </span>{" "}
                    {selectedItem.ma_nd}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Họ và tên:
                    </span>{" "}
                    {selectedItem.ho_ten}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Email:
                    </span>{" "}
                    {selectedItem.email}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số điện thoại:
                    </span>{" "}
                    {selectedItem.so_dien_thoai || "Chưa cập nhật"}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Số CCCD:
                    </span>{" "}
                    {selectedItem.cccd || "Chưa cập nhật"}
                  </div>

                  <div>
                    <span className="font-semibold text-neutral-500">
                      Trạng thái tài khoản:
                    </span>{" "}
                    {selectedItem.trang_thai}
                  </div>
                </>
              )}
              {/* Asset Details */}
              {selectedItem.ma_tai_san &&
                selectedItem.stt_tai_san === undefined && (
                  <>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Mã tài sản:
                      </span>{" "}
                      {selectedItem.ma_tai_san}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Tên tài sản:
                      </span>{" "}
                      {selectedItem.ten_tai_san}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Giá trị đền bù:
                      </span>{" "}
                      {formatCurrency(selectedItem.gia_tien_tai_san)}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Phòng được trang bị:
                      </span>{" "}
                      {selectedItem.phong}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Trạng thái:
                      </span>{" "}
                      {selectedItem.trang_thai}
                    </div>
                  </>
                )}
              {/* Room Details */}
              {selectedItem.ma_phong &&
                selectedItem.so_giuong_toi_da !== undefined && (
                  <>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Mã phòng:
                      </span>{" "}
                      {selectedItem.ma_phong}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Số phòng:
                      </span>{" "}
                      Phòng {selectedItem.so_phong}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Giới tính cho phép:
                      </span>{" "}
                      {selectedItem.gioi_tinh_cho_phep}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Số giường tối đa:
                      </span>{" "}
                      {selectedItem.so_giuong_toi_da}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Số giường đã thuê:
                      </span>{" "}
                      {selectedItem.so_giuong_da_thue}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Giá thuê nguyên phòng:
                      </span>{" "}
                      {formatCurrency(selectedItem.gia_thue_nguyen_phong)}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Trạng thái:
                      </span>{" "}
                      {selectedItem.trang_thai}
                    </div>
                  </>
                )}
              {/* Bed Details */}
              {selectedItem.ma_phong &&
                selectedItem.stt_giuong !== undefined && (
                  <>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Mã phòng:
                      </span>{" "}
                      {selectedItem.ma_phong}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Số thứ tự giường:
                      </span>{" "}
                      Giường G{selectedItem.stt_giuong}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Giá thuê giường:
                      </span>{" "}
                      {formatCurrency(selectedItem.gia_thue_giuong)}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Trạng thái:
                      </span>{" "}
                      {selectedItem.trang_thai}
                    </div>
                  </>
                )}
              {/* Room Asset Details */}
              {selectedItem.ma_phong &&
                selectedItem.stt_tai_san !== undefined && (
                  <>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Mã phòng:
                      </span>{" "}
                      {selectedItem.ma_phong}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Số thứ tự tài sản:
                      </span>{" "}
                      TS#{selectedItem.stt_tai_san}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Tên tài sản:
                      </span>{" "}
                      {selectedItem.ten_tai_san}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Mã tài sản gốc:
                      </span>{" "}
                      {selectedItem.ma_tai_san}
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-500">
                        Trạng thái:
                      </span>{" "}
                      {selectedItem.trang_thai}
                    </div>
                  </>
                )}
              {/* Service Details */}
              {selectedItem.ma_dv && (
                <>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã dịch vụ:
                    </span>{" "}
                    {selectedItem.ma_dv}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Tên dịch vụ:
                    </span>{" "}
                    {selectedItem.ten_dv}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Đơn giá:
                    </span>{" "}
                    {formatCurrency(selectedItem.don_gia)}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Đơn vị tính:
                    </span>{" "}
                    {selectedItem.don_vi_tinh}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Tình trạng:
                    </span>{" "}
                    {selectedItem.tinh_trang}
                  </div>
                </>
              )}
              {/* Rule Details */}
              {selectedItem.code && (
                <>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Mã quy định:
                    </span>{" "}
                    {selectedItem.code}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Tên quy định:
                    </span>{" "}
                    {selectedItem.name}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Loại quy định:
                    </span>{" "}
                    {selectedItem.type}
                  </div>
                  <div>
                    <span className="font-semibold text-neutral-500">
                      Trạng thái áp dụng:
                    </span>{" "}
                    {selectedItem.status}
                  </div>
                  <div className="col-span-2">
                    <span className="font-semibold text-neutral-500">
                      Nội dung mô tả chi tiết:
                    </span>{" "}
                    {selectedItem.desc}
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-neutral-100 pt-4 mt-6">
              {isEditingReg ? (
                <>
                  <button
                    onClick={() => {
                      setIsEditingReg(false);
                    }}
                    className="border border-neutral-300 hover:bg-neutral-50 text-gray-700 px-5 py-2 rounded text-sm font-semibold transition cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={async () => {
                      if (!editRegData.soDienThoai) {
                        alert("Vui lòng điền số điện thoại.");
                        return;
                      }
                      const cleanPhone = String(editRegData.soDienThoai).replace(/\D/g, "");
                      if (cleanPhone.length !== 10) {
                        alert("Số điện thoại phải có đúng 10 chữ số.");
                        return;
                      }
                      if (!editRegData.thoiGianThue) {
                        alert("Vui lòng nhập thời hạn thuê.");
                        return;
                      }
                      const termMonths = Number(editRegData.thoiGianThue);
                      if (isNaN(termMonths) || termMonths < 1 || termMonths > 12) {
                        alert("Thời hạn thuê phải từ 1 đến 12 tháng.");
                        return;
                      }
                      if (editRegData.mucGia !== undefined && editRegData.mucGia !== null && editRegData.mucGia !== "") {
                        const price = Number(editRegData.mucGia);
                        if (isNaN(price) || price <= 100000) {
                          alert("Mức giá mong muốn phải trên 100,000đ.");
                          return;
                        }
                      }
                      if (!editRegData.ngayDuKienVaoO) {
                        alert("Vui lòng chọn ngày dự kiến dọn vào.");
                        return;
                      }
                      const dateDk = new Date(editRegData.ngayDuKienVaoO);
                      dateDk.setHours(0, 0, 0, 0);
                      const dateLap = new Date(selectedItem.ngay_lap);
                      dateLap.setHours(0, 0, 0, 0);
                      if (dateDk.getTime() < dateLap.getTime()) {
                        alert("Ngày dự kiến vào không được nhỏ hơn ngày lập phiếu.");
                        return;
                      }

                      await handleAction(async () => {
                        await updateRegistration(selectedItem.ma_phieu_dk, editRegData);
                        const updatedItem = {
                          ...selectedItem,
                          soDienThoai: cleanPhone,
                          hinh_thuc_dat_phong: editRegData.hinhThucDatPhong,
                          khu_vuc_mong_muon: editRegData.khuVucMongMuon,
                          muc_gia: editRegData.mucGia,
                          thoi_gian_thue: editRegData.thoiGianThue,
                          tieu_chi_khac: editRegData.tieuChiKhac,
                          ngay_du_kien_vao_o: editRegData.ngayDuKienVaoO,
                          trang_thai: editRegData.trangThai || selectedItem.trang_thai,
                          email: editRegData.email,
                          ngay_sinh: editRegData.ngaySinh,
                          so_luong: editRegData.soLuong,
                        };
                        setSelectedItem(updatedItem);

                        setRegistrations((prev: any[]) =>
                          prev.map((r) =>
                            r.ma_phieu_dk === selectedItem.ma_phieu_dk ? updatedItem : r
                          )
                        );

                        setIsEditingReg(false);
                      }, "Đã cập nhật phiếu đăng ký.");
                    }}
                    className="bg-neutral-950 text-white px-5 py-2 rounded text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
                    disabled={actionBusy}
                  >
                    {actionBusy ? "Đang xử lý..." : "Lưu"}
                  </button>
                </>
              ) : (
                <>
                  {role === "Quản lý" && selectedItem?.ma_phieu_tp && selectedItem?.trang_thai === "Chờ xác nhận bảng đối soát" && (
                    <button
                      onClick={async () => {
                        await handleAction(
                          () => confirmCheckoutDiscrepancy(selectedItem.ma_phieu_tp),
                          "Quản lý đã ký xác nhận Khách hàng đồng ý đối soát."
                        );
                        setActiveModal(null);
                        setSelectedItem(null);
                      }}
                      className="bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2 rounded text-sm font-semibold transition cursor-pointer mr-2"
                      disabled={actionBusy}
                    >
                      {actionBusy ? "Đang xử lý..." : "Xác nhận khách đồng ý đối soát"}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setActiveModal(null);
                      setSelectedItem(null);
                      setIsEditingReg(false);
                    }}
                    className="bg-[#172018] hover:bg-neutral-800 text-white px-5 py-2 rounded text-sm font-semibold transition cursor-pointer"
                  >
                    Đóng
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
