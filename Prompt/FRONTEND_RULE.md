# Frontend Design & Implementation Guidelines (FRONTEND RULES)

This document specifies the user interface (UI) and user experience (UX) design and implementation standards for the **HomeStay Dorm** system. All AI Agents, Copilots, and developers must strictly follow these rules.

---

## 1. SEARCHABLE COMBOBOX REGULATION (MANDATORY)

### 1.1 General Principle
Any UI element that performs a **search (Search)** or allows **selecting entities from a dynamic or large list (Dropdown/Select)**—such as Room list, Bed list, Customer list, Contract list, Registration form list, etc.—**MUST utilize a Searchable Combobox** (a dropdown element integrated with a real-time filtering search input).

> [!IMPORTANT]
> Do **NOT** use the browser's default `<select>` tag or basic `<input type="text">` fields for fields that require linking or looking up relational entities.

### 1.2 Mandatory Locations for Searchable Comboboxes

Searchable Comboboxes must be implemented in the following specific business screens:

#### A. Workflow 1: Room Rental Registration & Viewing Schedule
1. **Create Room Viewing Schedule (Select Registration Form):**
   * The registration selection field must be a Searchable Combobox, allowing fast searching by: *Registration Form ID* (`Mã phiếu đăng ký`), *Customer Name* (`Họ tên khách hàng`), or *Customer Phone Number* (`Số điện thoại khách hàng`).
2. **Create Room Viewing Schedule (Select Rooms to View):**
   * The field to select vacant rooms for viewing must support search by: *Room Number* (`Số phòng`) or *Room ID* (`Mã phòng`).
   * Selected rooms must be displayed as tags/badges with a quick-remove `x` button (multi-select searchable combobox).

#### B. Workflow 2: Deposit & Booking Confirmation
3. **Create Deposit Form (Select Customer):**
   * The customer lookup field must accept National ID (CCCD) or Phone Number. Use a searchable combobox to suggest existing customers in the system and auto-fill their personal details.
4. **Create Deposit Form (Select Room/Bed to Book):**
   * The room/bed selection field must be a Searchable Combobox filtering available rooms/beds:
     * *For entire room booking:* Search by vacant Room Number or Room ID.
     * *For individual bed booking:* Search by Bed ID (e.g., `PH_001-1`, `PH_001-2`) or corresponding room number.
     * Selected items must be displayed as tags/badges with a quick-remove option.

#### C. Workflow 3 & Routine Tasks: Contracts & Receipts
5. **Create Contract (Look up Customer from Deposit Form):**
   * The customer lookup field for contract creation must support search by National ID (CCCD) or Phone Number to automatically retrieve the latest successful deposit form with the status `Đã đặt cọc` (Deposited).
6. **Create Contract (Add Accompanied Group Members):**
   * The input field to add co-occupants/members must be a Searchable Combobox to search by National ID (CCCD), Full Name, or Phone Number of existing registered users to add them to the tenant list.
7. **Create First-period & Monthly Receipts (Select Contract):**
   * The contract selection field used for creating receipts or checking receipt history must allow quick search by *Contract ID* (`Mã hợp đồng`), *Primary Customer Name* (`Họ tên khách hàng chính`), or *Room/Bed ID* (`Mã phòng/giường`).

#### D. Workflow 5: Checkout & Refund
8. **Create Room Checkout Form (Select Active Contract):**
   * The checkout request interface must use a Searchable Combobox to look up active contracts (status `Đang hoạt động`) by *Contract ID*, *Customer Name*, or *Room/Bed ID*.
9. **Create Checkout Reconciliation Sheet (Select Room Checkout Form):**
   * The Accountant must select the checkout form to reconcile via a Searchable Combobox, searching by *Checkout Form ID* (`Mã phiếu trả phòng`) or *Customer Name*.