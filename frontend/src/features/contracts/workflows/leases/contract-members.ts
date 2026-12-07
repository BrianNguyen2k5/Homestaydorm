export const selectedContractMembers = (contract: any) => {
  const members = Array.isArray(contract?.members)
    ? contract.members
    : Array.isArray(contract?.danhSachNguoiThue)
      ? contract.danhSachNguoiThue
      : [];

  return members;
};

export const selectedContractMemberCount = (contract: any) => {
  const members = selectedContractMembers(contract);
  const explicitCount = Number(contract?.soLuongNguoi);
  return Number.isFinite(explicitCount) && explicitCount > 0
    ? explicitCount
    : Math.max(members.length + 1, 1);
};
