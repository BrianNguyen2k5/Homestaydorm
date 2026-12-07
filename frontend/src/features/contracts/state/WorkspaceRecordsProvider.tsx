import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  fetchAdminAssets,
  fetchAdminRules,
  fetchAdminServices,
  fetchAdminUsers,
  fetchCheckoutRequests,
  fetchContracts,
  fetchDeposits,
  fetchRefundReports,
  fetchRegistrations,
  fetchRooms,
  fetchSchedules,
} from "../api";
import type { Role } from "../types";

function useRecords(role: Role) {
  const requests = useRef({ sequence: 0 });
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [failedResources, setFailedResources] = useState<string[]>([]);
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
  const [rawUsers, setUsers] = useState<any[]>([]);
  const [rawAssets, setAssets] = useState<any[]>([]);
  const [rawServices, setServices] = useState<any[]>([]);
  const [rawRules, setRules] = useState<any[]>([]);

  const fetchData = useCallback(async () => {
    const request = ++requests.current.sequence;
    setLoading(true);
    setApiError("");
    const tasks: Promise<string | null>[] = [];
    function load<T>(
      label: string,
      fetchResource: () => Promise<T>,
      update: (data: T) => void,
    ) {
      tasks.push(
        fetchResource()
          .then((data) => {
            if (request === requests.current.sequence) update(data);
            return null;
          })
          .catch(() => label),
      );
    }

    if (role !== "Quản trị hệ thống") {
      load("phiếu đặt cọc", fetchDeposits, setDeposits);
      load("hợp đồng", fetchContracts, setContracts);
      load("phiếu trả phòng", fetchCheckoutRequests, setCheckouts);
    }
    if (role === "Sale") {
      load("phiếu đăng ký", fetchRegistrations, setRegistrations);
      load("lịch xem phòng", fetchSchedules, setSchedules);
    }
    if (role === "Kế toán") {
      load("báo cáo hoàn cọc", fetchRefundReports, setRefundReports);
    } else {
      load("danh mục phòng và giường", fetchRooms, setRoomsData);
    }
    if (role === "Quản lý" || role === "Quản trị hệ thống") {
      load("danh mục tài sản", fetchAdminAssets, ({ assets, roomAssets }) => {
        setAssets(assets);
        setRoomAssets(roomAssets);
      });
    }
    if (role === "Quản trị hệ thống") {
      load("danh mục người dùng", fetchAdminUsers, setUsers);
      load("danh mục dịch vụ", fetchAdminServices, setServices);
      load("nội quy và điều kiện thuê", fetchAdminRules, (rules) => {
        setRules([
          ...rules.noiQuy.map(
            (rule: {
              ma_noi_quy: string;
              ten_noi_quy: string;
              mo_ta: string;
              trang_thai: string;
            }) => ({
              id: rule.ma_noi_quy,
              code: rule.ma_noi_quy,
              name: rule.ten_noi_quy,
              desc: rule.mo_ta,
              status: rule.trang_thai,
              type: "Nội quy",
            }),
          ),
          ...rules.dieuKien.map(
            (rule: {
              ma_dkt: string;
              ten_dkt: string;
              mo_ta: string;
              trang_thai: string;
            }) => ({
              id: rule.ma_dkt,
              code: rule.ma_dkt,
              name: rule.ten_dkt,
              desc: rule.mo_ta,
              status: rule.trang_thai,
              type: "Điều kiện thuê",
            }),
          ),
        ]);
      });
    }

    const results = await Promise.all(tasks);
    if (request === requests.current.sequence) {
      setFailedResources(results.filter((result) => result !== null));
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    const pending = requests.current;
    startTransition(() => {
      void fetchData();
    });
    return () => {
      pending.sequence++;
    };
  }, [fetchData]);

  return {
    rawRegistrations,
    rawSchedules,
    rawDeposits,
    rawContracts,
    rawCheckouts,
    rawRefundReports,
    rawRoomsData,
    rawRoomAssets,
    rawUsers,
    rawAssets,
    rawServices,
    rawRules,
    loading,
    apiError,
    failedResources,
    setApiError,
    setLoading,
    setRegistrations,
    fetchData,
  };
}

export type WorkspaceRecords = ReturnType<typeof useRecords>;

const RecordsContext = createContext<WorkspaceRecords | null>(null);

export function WorkspaceRecordsProvider({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const records = useRecords(role);
  return (
    <RecordsContext.Provider value={records}>
      {children}
    </RecordsContext.Provider>
  );
}

export function useWorkspaceRecords() {
  const records = useContext(RecordsContext);
  if (!records) throw new Error("WorkspaceRecordsProvider is required");
  return records;
}
