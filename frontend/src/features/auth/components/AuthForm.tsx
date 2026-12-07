"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState } from "react";
import { login } from "../api";
import { roleToContractRole, saveSession } from "../auth-storage";
import { getWorkspaceEntry } from "@/features/contracts/routes";
import type { AuthPayload } from "../types";

const demoAccounts = [
  {
    email: "sale@homestay.local",
    password: "123",
    label: "Nhân viên Sale",
    desc: "Lập phiếu đăng ký, cọc, hợp đồng",
  },
  {
    email: "accounting@homestay.local",
    password: "123",
    label: "Nhân viên Kế toán",
    desc: "Duyệt cọc, đối soát, thanh toán",
  },
  {
    email: "manager@homestay.local",
    password: "123",
    label: "Quản lý",
    desc: "Bàn giao, theo dõi, trả phòng",
  },
  {
    email: "staff@homestay.local",
    password: "123",
    label: "Quản trị hệ thống",
    desc: "Quản lý người dùng, phòng, tài sản",
  },
];

export function AuthForm() {
  const router = useRouter();
  const [payload, setPayload] = useState<AuthPayload>({
    fullName: "",
    email: "sale@homestay.local",
    password: "123",
    role: "customer",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const session = await login(payload);
      const role = roleToContractRole(session.user.role);
      if (!role) {
        setError("Tài khoản này không có quyền vào khu vực nghiệp vụ.");
        return;
      }
      saveSession(session);
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(getWorkspaceEntry(role, next));
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Không thể xử lý yêu cầu.",
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(field: keyof AuthPayload, value: string) {
    setPayload((current) => ({
      ...current,
      [field]: value,
    }));
  }

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4 md:p-8 text-[#172018]">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* Left Side: Info, Demo Accounts & Routing Principle (Aesthetic Gradient Panel) */}
        <section className="lg:col-span-5 bg-gradient-to-br from-[#172018] to-[#2e4a31] text-white p-8 flex flex-col justify-between space-y-8 relative overflow-hidden">
          {/* Background glow decorator */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20" />

          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
                Homestay Dorm System
              </p>
            </div>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
              Hệ thống Quản lý Lưu trú
            </h2>
            <p className="mt-3 text-sm text-emerald-100/70 leading-relaxed">
              Chào mừng bạn đến với hệ thống Homestay Dorm. Giao diện tự động
              phân quyền nghiệp vụ dựa trên tài khoản của bạn.
            </p>
          </div>

          {/* Quick Demo Login Cards */}
          <div className="space-y-3 relative z-10">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Tài khoản mẫu thực tế
            </p>
            <div className="space-y-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => {
                    setPayload((current) => ({
                      ...current,
                      email: acc.email,
                      password: acc.password,
                    }));
                  }}
                  type="button"
                  className="w-full text-left p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition duration-150 flex items-center justify-between group cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{acc.label}</p>
                    <p className="text-[11px] text-emerald-300/80 font-semibold font-mono mt-0.5">
                      {acc.email}
                    </p>
                    <p className="text-[10px] text-emerald-100/50 mt-1">
                      {acc.desc}
                    </p>
                  </div>
                  <span className="text-[10px] px-2 py-1 rounded bg-white/10 border border-white/10 font-bold group-hover:bg-emerald-500 group-hover:text-white transition duration-150">
                    Chọn
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Side: Form (Login) */}
        <section className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-center bg-gray-50">
          <div className="w-full max-w-md mx-auto space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-[#172018]">
                Đăng nhập hệ thống
              </h1>
              <p className="text-sm text-gray-500 mt-1.5">
                Vui lòng điền thông tin chi tiết dưới đây
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#172018] uppercase tracking-wider">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={payload.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:border-[#2e4a31] focus:ring-1 focus:ring-[#2e4a31] outline-none transition bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#172018] uppercase tracking-wider">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  required
                  placeholder="Mật khẩu của bạn"
                  value={payload.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:border-[#2e4a31] focus:ring-1 focus:ring-[#2e4a31] outline-none transition bg-white"
                />
              </div>

              {error && (
                <div className="border border-red-200 bg-red-50 text-red-700 text-xs font-semibold px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#172018] hover:bg-[#2e4a31] text-white py-3 rounded-lg text-sm font-bold shadow-md hover:shadow-lg transition duration-200 disabled:bg-gray-300 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? "Đang xử lý..." : "Đăng nhập"}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
