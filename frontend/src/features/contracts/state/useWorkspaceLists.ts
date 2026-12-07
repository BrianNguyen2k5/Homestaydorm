import { startTransition, useEffect, useMemo, useState } from "react";
import { filterWorkspaceRecords } from "./filter-workspace-records";
import { getStatusOptions, showStatusFilter } from "./status-options";
import type { WorkspaceRecords } from "./WorkspaceRecordsProvider";
import type { WorkspaceView } from "./views";

const itemsPerPage = 20;

export function useWorkspaceLists(
  records: WorkspaceRecords,
  activeTab: WorkspaceView,
) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterGender, setFilterGender] = useState("");
  const [depositPage, setDepositPage] = useState(1);
  const [contractsPage, setContractsPage] = useState(1);
  const [handoverPage, setHandoverPage] = useState(1);
  const [checkoutPage, setCheckoutPage] = useState(1);
  const [checkoutProtocolPage, setCheckoutProtocolPage] = useState(1);
  const [registrationsPage, setRegistrationsPage] = useState(1);
  const [schedulesPage, setSchedulesPage] = useState(1);

  useEffect(() => {
    startTransition(() => {
      setSearchTerm("");
      setFilterStatus("");
      setFilterType("");
      setFilterGender("");
      setDepositPage(1);
      setSchedulesPage(1);
    });
  }, [activeTab]);

  useEffect(() => {
    startTransition(() => {
      setContractsPage(1);
      setHandoverPage(1);
      setCheckoutPage(1);
      setCheckoutProtocolPage(1);
      setRegistrationsPage(1);
      setSchedulesPage(1);
      setDepositPage(1);
    });
  }, [searchTerm, filterStatus, filterType, filterGender]);

  const filters = { searchTerm, filterStatus, filterType, filterGender };
  const filteredRecords = useMemo(
    () =>
      filterWorkspaceRecords(records, activeTab, {
        searchTerm,
        filterStatus,
        filterType,
        filterGender,
      }),
    [records, activeTab, searchTerm, filterStatus, filterType, filterGender],
  );
  const withinPageCount = (page: number, count: number) =>
    Math.min(page, Math.max(1, Math.ceil(count / itemsPerPage)));

  return {
    ...filteredRecords,
    ...filters,
    contractsPage: withinPageCount(
      contractsPage,
      filteredRecords.contracts.length,
    ),
    setContractsPage,
    handoverPage: withinPageCount(
      handoverPage,
      filteredRecords.contracts.filter(
        (item) => item.trangThai === "Chờ bàn giao",
      ).length,
    ),
    setHandoverPage,
    checkoutPage: withinPageCount(
      checkoutPage,
      filteredRecords.checkouts.length,
    ),
    setCheckoutPage,
    checkoutProtocolPage: withinPageCount(
      checkoutProtocolPage,
      filteredRecords.checkouts.filter(
        (item) => item.trang_thai === "Đã thanh toán",
      ).length,
    ),
    setCheckoutProtocolPage,
    registrationsPage: withinPageCount(
      registrationsPage,
      filteredRecords.registrations.length,
    ),
    setRegistrationsPage,
    schedulesPage: withinPageCount(
      schedulesPage,
      filteredRecords.schedules.length,
    ),
    setSchedulesPage,
    depositPage: withinPageCount(depositPage, filteredRecords.deposits.length),
    setDepositPage,
    itemsPerPage,
    setSearchTerm,
    setFilterStatus,
    setFilterType,
    setFilterGender,
    getStatusOptions: () => getStatusOptions(activeTab),
    showStatusFilter: () => showStatusFilter(activeTab),
  };
}
