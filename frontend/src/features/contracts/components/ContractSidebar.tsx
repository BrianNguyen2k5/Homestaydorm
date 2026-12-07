import Link from "next/link";
import { useState } from "react";
import { getRoleSections, type WorkspaceSection } from "../routes";
import type { Role, UserAccount } from "../types";

export function ContractSidebar({
  currentUser,
  onLogout,
  role,
  section,
  onSelectSection,
}: {
  currentUser: UserAccount;
  onLogout: () => void;
  role: Role;
  section: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
}) {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <aside className="border-b border-[#d8ded4] bg-[#fbfcf8] px-5 py-6 flex flex-col justify-between lg:border-b-0 lg:border-r lg:h-dvh lg:sticky lg:top-0 lg:overflow-y-auto">
      <div>
        <div className="border-b border-[#d8ded4] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#61705b]">
            Homestay Dorm
          </p>
          <h1 className="mt-2 text-2xl font-semibold">Nghiệp vụ homestay</h1>
        </div>

        <nav aria-label="Nghiệp vụ" className="mt-6 space-y-2">
          {getRoleSections(role).map((item) => (
            <Link
              className={`block w-full border px-4 py-3 text-left transition ${
                section === item.id
                  ? "border-[#172018] bg-[#172018] text-white"
                  : "border-transparent text-[#42503d] hover:border-[#c9d1c3] hover:bg-white"
              }`}
              key={item.id}
              href={item.href}
              aria-current={section === item.id ? "page" : undefined}
              onNavigate={(event) => {
                if (section !== item.id) return;
                event.preventDefault();
                onSelectSection(item.id);
              }}
            >
              <span className="block text-sm font-semibold">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-8 border-t border-[#d8ded4] pt-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#172018] flex items-center justify-center font-bold text-white text-base shrink-0">
            {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div className="flex-grow min-w-0">
            <p className="text-sm font-bold text-[#172018] leading-tight truncate">
              {currentUser.name}
            </p>
            <p className="text-xs text-[#61705b] mt-0.5">{currentUser.title}</p>
          </div>
        </div>
        <button
          onClick={() => setShowConfirm(true)}
          type="button"
          className="w-full text-center text-sm font-bold text-red-600 hover:text-red-700 transition px-2.5 py-2.5 rounded bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer"
        >
          Đăng xuất
        </button>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm bg-white border border-neutral-200 rounded-lg shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-neutral-900">
                Xác nhận đăng xuất
              </h3>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Bạn có chắc chắn muốn đăng xuất khỏi hệ thống Homestay Dorm không?
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                className="flex-1 py-2 px-4 rounded border border-neutral-300 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition cursor-pointer"
                onClick={() => setShowConfirm(false)}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                className="flex-1 py-2 px-4 rounded bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition cursor-pointer"
                onClick={onLogout}
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
