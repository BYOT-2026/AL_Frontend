import { afterEach, describe, expect, it, vi } from "vitest";

import { createRole } from "@/features/roles/api/create-role";

const roleResponse = {
  id: "01a25a24-2195-7e2b-9b79-ed8461cc7728",
  code: "theadmin",
  name: "TheAdmin",
  is_system: false,
  status: "active",
  permissions: ["roles.manage", "users.manage"],
  superior_roles: [],
};

const { postMock, requestMock } = vi.hoisted(() => ({
  postMock: vi.fn(),
  requestMock: vi.fn(),
}));

vi.mock("@/lib/api/client", () => ({
  createAppApiClient: () => ({
    post: postMock,
    request: requestMock,
    get: vi.fn(),
    patch: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  }),
}));

describe("createRole", () => {
  afterEach(() => {
    postMock.mockReset();
    requestMock.mockReset();
  });

  it("POSTs a JSON object with code, name, and permissions", async () => {
    requestMock.mockResolvedValue({ data: roleResponse, meta: { status: 201 } });

    await createRole({
      code: "theadmin",
      name: "TheAdmin",
      permissions: ["roles.manage", "users.manage"],
      superior_roles: [],
    });

    expect(requestMock).toHaveBeenCalledOnce();
    const options = requestMock.mock.calls[0]?.[0] as {
      method?: string;
      path?: string;
      body?: unknown;
      headers?: Record<string, string>;
    };
    expect(options.method).toBe("POST");
    expect(options.path).toBe("/api/v1/roles");
    expect(options.headers).toEqual({
      "Content-Type": "application/json;charset=UTF-8",
    });
    expect(options.body).toEqual({
      code: "theadmin",
      name: "TheAdmin",
      permissions: ["roles.manage", "users.manage"],
    });
    expect(typeof options.body).toBe("object");
    expect(Array.isArray(options.body)).toBe(false);
  });

  it("includes superior_roles when provided", async () => {
    requestMock.mockResolvedValue({ data: roleResponse, meta: { status: 201 } });

    await createRole({
      code: "showroom_lead",
      name: "Showroom Lead",
      permissions: ["master.view"],
      superior_roles: ["owner"],
    });

    const options = requestMock.mock.calls[0]?.[0] as { body?: Record<string, unknown> };
    expect(options.body?.superior_roles).toEqual(["owner"]);
  });
});