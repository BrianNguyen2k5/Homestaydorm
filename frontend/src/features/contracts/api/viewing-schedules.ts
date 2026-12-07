import { requestContracts, requestJson } from "./request";

export async function fetchSchedules() {
  return requestContracts("/schedules");
}

export async function createSchedule(data: unknown) {
  return requestJson("/schedules", "POST", data);
}

export async function updateScheduleStatus(maLich: string, data: unknown) {
  return requestJson(`/schedules/${maLich}/status`, "POST", data);
}
