import type { Customer } from "@/features/customer/model/customer.types";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import type { Supplier } from "@/features/supplier/model/supplier.types";
import type { UserListItem } from "@/features/users/types/user-list-item";

export const sampleRole: RoleApiItem = {
  id: "01a25a24-219c-7c2e-970f-c4a92d189ed9",
  code: "owner",
  name: "Owner",
  isSystem: true,
  status: "active",
  permissions: ["users.manage", "roles.manage"],
  superiorRoles: [],
};

export const sampleUser: UserListItem = {
  id: "2",
  username: "priya",
  firstName: "Priya",
  lastName: "Nair",
  role: "sales_rep",
  status: "active",
  phone: "9845012345",
};

export const sampleCustomer: Customer = {
  id: "10",
  companyId: "1",
  leadId: null,
  name: "Acme Lighting",
  phone: "9900000000",
  email: "billing@acme.test",
  address: "MG Road",
  gstin: "29AAAAA0000A1Z5",
  state: "Karnataka",
  pincode: "560001",
  country: "India",
  gstType: "regular",
  pan: null,
  status: "active",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

export const sampleSupplier: Supplier = {
  id: "20",
  companyId: "1",
  name: "Wire Co",
  phone: "8800000000",
  email: "ops@wireco.test",
  gstin: "29BBBBB0000B1Z5",
  address: "Industrial Area",
  state: null,
  pincode: null,
  country: null,
  gstType: null,
  pan: null,
  status: "active",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};