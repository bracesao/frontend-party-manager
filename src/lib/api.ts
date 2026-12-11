import axios from "axios";

export type UserRole = "COMPANY_OWNER" | "EMPLOYEE";

export interface AuthUser {
  userId: string;
  companyId: string;
  name: string;
  email: string;
  role: UserRole;
}

interface ApiErrorBody {
  message?: string;
  detail?: string;
}

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export const api = axios.create({
  baseURL: `${apiBaseUrl}/api/v1`,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

function getCookie(name: string) {
  return document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.split("=")
    .slice(1)
    .join("=");
}

export async function prepareCsrf() {
  await api.get("/auth/csrf");
}

api.interceptors.request.use(async (config) => {
  if (
    ["post", "put", "patch", "delete"].includes(
      config.method?.toLowerCase() ?? "",
    )
  ) {
    let token = getCookie("XSRF-TOKEN");
    if (!token) {
      await prepareCsrf();
      token = getCookie("XSRF-TOKEN");
    }
    if (token) config.headers.set("X-XSRF-TOKEN", decodeURIComponent(token));
  }
  return config;
});

export function getApiError(error: unknown) {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const status = error.response?.status;
    if (status === 401) return "Email ou password incorretos.";
    if (status === 403)
      return "A sua conta não tem acesso a esta funcionalidade. Se precisar, fale com o dono da empresa.";
    return (
      error.response?.data?.message ||
      error.response?.data?.detail ||
      "Não foi possível concluir o pedido. Tente novamente."
    );
  }
  return "Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.";
}

export async function login(email: string, password: string) {
  await prepareCsrf();
  const { data } = await api.post<AuthUser>("/auth/login", { email, password });
  return data;
}

let refreshInFlight: Promise<AuthUser> | null = null;

export function resumeSession() {
  if (!refreshInFlight) {
    refreshInFlight = api
      .post<AuthUser>("/auth/refresh")
      .then(({ data }) => data)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

export async function logout() {
  await api.post("/auth/logout");
}

export interface TeamMember {
  id: string;
  companyId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: "ACTIVE" | "INACTIVE";
}

export async function getTeam(companyId: string) {
  const { data } = await api.get<TeamMember[]>(`/companies/${companyId}/users`);
  return data;
}

export async function createEmployee(
  companyId: string,
  input: { name: string; email: string; password: string; phone: string },
) {
  const { data } = await api.post<TeamMember>(`/companies/${companyId}/users`, {
    ...input,
    role: "EMPLOYEE",
  });
  return data;
}

export async function deleteEmployee(companyId: string, userId: string) {
  await api.delete(`/companies/${companyId}/users/${userId}`);
}

export interface Customer {
  id: string;
  companyId: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  identityDocument: string | null;
}

export function listCustomers(companyId: string) {
  return api
    .get<Customer[]>(`/companies/${companyId}/customers`)
    .then(({ data }) => data);
}

export function addCustomer(
  companyId: string,
  input: Omit<Customer, "id" | "companyId">,
) {
  return api
    .post<Customer>(`/companies/${companyId}/customers`, input)
    .then(({ data }) => data);
}

export function deleteCustomer(companyId: string, customerId: string) {
  return api.delete(`/companies/${companyId}/customers/${customerId}`);
}

export interface MaterialUnit {
  id: string;
  companyId: string;
  materialId: string;
  code: string;
  status: "AVAILABLE" | "RENTED" | "DAMAGED" | "LOST";
}

export interface Material {
  id: string;
  companyId: string;
  name: string;
  category: string;
  description: string | null;
}

export async function listMaterials(companyId: string) {
  const { data } = await api.get<Material[]>(
    `/companies/${companyId}/materials`,
  );
  return Promise.all(
    data.map(async (material) => {
      const { data: units } = await api.get<MaterialUnit[]>(
        `/companies/${companyId}/materials/${material.id}/units`,
      );
      return { ...material, units };
    }),
  );
}

export function addMaterial(
  companyId: string,
  input: Pick<Material, "name" | "category" | "description">,
) {
  return api
    .post<Material>(`/companies/${companyId}/materials`, input)
    .then(({ data }) => data);
}

export function deleteMaterial(companyId: string, materialId: string) {
  return api.delete(`/companies/${companyId}/materials/${materialId}`);
}

export function addMaterialUnit(
  companyId: string,
  materialId: string,
  code: string,
) {
  return api
    .post<MaterialUnit>(
      `/companies/${companyId}/materials/${materialId}/units`,
      { code },
    )
    .then(({ data }) => data);
}

export function setMaterialUnitStatus(
  companyId: string,
  materialId: string,
  unitId: string,
  status: MaterialUnit["status"],
) {
  return api
    .patch<MaterialUnit>(
      `/companies/${companyId}/materials/${materialId}/units/${unitId}/status`,
      { status },
    )
    .then(({ data }) => data);
}

export function deleteMaterialUnit(
  companyId: string,
  materialId: string,
  unitId: string,
) {
  return api.delete(
    `/companies/${companyId}/materials/${materialId}/units/${unitId}`,
  );
}

export interface EventRecord {
  id: string;
  companyId: string;
  title: string;
  description: string | null;
  status: string;
}

export function listEvents(companyId: string) {
  return api
    .get<EventRecord[]>(`/companies/${companyId}/events`)
    .then(({ data }) => data);
}

export function addEvent(
  companyId: string,
  title: string,
  description: string,
) {
  return api
    .post<EventRecord>(`/companies/${companyId}/events`, { title, description })
    .then(({ data }) => data);
}

export function deleteEvent(companyId: string, eventId: string) {
  return api.delete(`/companies/${companyId}/events/${eventId}`);
}

export interface CatalogPackage {
  id: string;
  eventId: string;
  companyId: string;
  name: string;
  price: number;
  status: string;
}

export interface CatalogPackageMaterial {
  materialId: string;
  materialName: string;
  quantity: number;
}

export async function listPackages(companyId: string, events: EventRecord[]) {
  const records = await Promise.all(
    events.map(async (event) => {
      const { data } = await api.get<CatalogPackage[]>(
        `/companies/${companyId}/events/${event.id}/packages`,
      );
      return data;
    }),
  );
  return records.flat();
}

export function addPackage(
  companyId: string,
  eventId: string,
  name: string,
  price: number,
) {
  return api
    .post<CatalogPackage>(
      `/companies/${companyId}/events/${eventId}/packages`,
      { name, price },
    )
    .then(({ data }) => data);
}

export function updateCatalogPackage(
  companyId: string,
  item: CatalogPackage,
  input: { name: string; price: number },
) {
  return api
    .put<CatalogPackage>(
      `/companies/${companyId}/events/${item.eventId}/packages/${item.id}`,
      input,
    )
    .then(({ data }) => data);
}

export function setCatalogPackageStatus(
  companyId: string,
  item: CatalogPackage,
  status: "ACTIVE" | "INACTIVE",
) {
  return api
    .patch<CatalogPackage>(
      `/companies/${companyId}/events/${item.eventId}/packages/${item.id}/status`,
      { status },
    )
    .then(({ data }) => data);
}

export function deleteCatalogPackage(companyId: string, item: CatalogPackage) {
  return api.delete(
    `/companies/${companyId}/events/${item.eventId}/packages/${item.id}`,
  );
}

export function listPackageMaterials(companyId: string, item: CatalogPackage) {
  return api
    .get<
      CatalogPackageMaterial[]
    >(`/companies/${companyId}/events/${item.eventId}/packages/${item.id}/materials`)
    .then(({ data }) => data);
}

export function addPackageMaterial(
  companyId: string,
  item: CatalogPackage,
  materialId: string,
  quantity: number,
) {
  return api
    .post<CatalogPackageMaterial>(
      `/companies/${companyId}/events/${item.eventId}/packages/${item.id}/materials`,
      { materialId, quantity },
    )
    .then(({ data }) => data);
}

export function updatePackageMaterial(
  companyId: string,
  item: CatalogPackage,
  materialId: string,
  quantity: number,
) {
  return api
    .put<CatalogPackageMaterial>(
      `/companies/${companyId}/events/${item.eventId}/packages/${item.id}/materials/${materialId}`,
      { materialId, quantity },
    )
    .then(({ data }) => data);
}

export function removePackageMaterial(
  companyId: string,
  item: CatalogPackage,
  materialId: string,
) {
  return api.delete(
    `/companies/${companyId}/events/${item.eventId}/packages/${item.id}/materials/${materialId}`,
  );
}

export interface FinancialSummary {
  totalReceived: number;
  totalExpenses: number;
  netFlow: number;
}

export interface FinancialTransaction {
  id: string;
  type: "INCOME" | "EXPENSE";
  description: string;
  category: string;
  amount: number;
  paymentMethod: string;
  transactionDate: string;
  reservationId: string | null;
}

export function getFinancialSummary(
  companyId: string,
  startDate: string,
  endDate: string,
) {
  return api
    .get<FinancialSummary>(`/companies/${companyId}/financial/summary`, {
      params: { startDate, endDate },
    })
    .then(({ data }) => data);
}

export function getFinancialTransactions(
  companyId: string,
  startDate: string,
  endDate: string,
) {
  return api
    .get<
      FinancialTransaction[]
    >(`/companies/${companyId}/financial/transactions`, { params: { startDate, endDate } })
    .then(({ data }) => data);
}

export interface ExpenseRecord {
  id: string;
  companyId: string;
  description: string;
  category: "MATERIALS" | "LABOR" | "TRANSPORT" | "RENTAL" | "OTHER";
  amount: number;
  paymentMethod: "CASH" | "BANK_TRANSFER" | "MULTICAIXA_EXPRESS";
  expenseDate: string;
  reservationId: string | null;
}

export function addExpense(
  companyId: string,
  expense: Omit<ExpenseRecord, "id" | "companyId">,
) {
  return api
    .post<ExpenseRecord>(`/companies/${companyId}/expenses`, expense)
    .then(({ data }) => data);
}

export function updateExpense(
  companyId: string,
  expenseId: string,
  expense: Omit<ExpenseRecord, "id" | "companyId">,
) {
  return api
    .put<ExpenseRecord>(
      `/companies/${companyId}/expenses/${expenseId}`,
      expense,
    )
    .then(({ data }) => data);
}

export function deleteExpense(companyId: string, expenseId: string) {
  return api.delete(`/companies/${companyId}/expenses/${expenseId}`);
}

export interface CompanyRecord {
  id: string;
  name: string;
  taxId: string;
  email: string;
  phone: string;
  expressPhone: string;
  address: string;
  ibans: string[];
  deliveryFee: number;
}

export function getCompany(companyId: string) {
  return api
    .get<CompanyRecord>(`/companies/${companyId}`)
    .then(({ data }) => data);
}

export function updateCompany(
  companyId: string,
  company: Omit<CompanyRecord, "id">,
) {
  return api
    .put<CompanyRecord>(`/companies/${companyId}`, company)
    .then(({ data }) => data);
}

export interface ReservationRecord {
  id: string;
  eventId: string;
  customerId: string;
  packageId: string | null;
  customPackageId: string | null;
  eventDate: string;
  eventLocation: string;
  deliveryOption: "CUSTOMER_PICKUP" | "COMPANY_DELIVERY";
  status:
    | "IN_PREPARATION"
    | "MATERIALS_DELIVERED"
    | "AWAITING_RETURN"
    | "COMPLETED"
    | "CANCELLED";
  totalAmount: number;
}

export function listReservations(companyId: string) {
  return api
    .get<ReservationRecord[]>(`/companies/${companyId}/reservations`)
    .then(({ data }) => data);
}

export function addReservation(
  companyId: string,
  input: {
    eventId: string;
    customerId: string;
    packageId: string;
    eventDate: string;
    eventLocation: string;
    deliveryOption: ReservationRecord["deliveryOption"];
  },
) {
  const { eventId, customerId, packageId, ...body } = input;
  const payload = {
    ...body,
    eventDate: new Date(body.eventDate).toISOString(),
  };
  return api
    .post<ReservationRecord>(
      `/companies/${companyId}/events/${eventId}/customers/${customerId}/package/${packageId}/reservations`,
      payload,
    )
    .then(({ data }) => data);
}

export function setReservationStatus(
  companyId: string,
  reservation: ReservationRecord,
  status: ReservationRecord["status"],
) {
  const packageId = reservation.packageId || reservation.customPackageId;
  if (!packageId) throw new Error("Reserva sem pacote associado.");
  return api
    .patch<ReservationRecord>(
      `/companies/${companyId}/events/${reservation.eventId}/customers/${reservation.customerId}/package/${packageId}/reservations/${reservation.id}/status`,
      { status },
    )
    .then(({ data }) => data);
}

export function updateReservation(
  companyId: string,
  reservation: ReservationRecord,
  input: {
    eventDate?: string;
    eventLocation?: string;
    deliveryOption?: ReservationRecord["deliveryOption"];
  },
) {
  const packageId = reservation.packageId || reservation.customPackageId;
  if (!packageId) throw new Error("Reserva sem pacote associado.");
  const payload = {
    ...input,
    eventDate: input.eventDate ? new Date(input.eventDate).toISOString() : undefined,
  };
  return api
    .patch<ReservationRecord>(
      `/companies/${companyId}/events/${reservation.eventId}/customers/${reservation.customerId}/package/${packageId}/reservations/${reservation.id}`,
      payload,
    )
    .then(({ data }) => data);
}

export function deleteReservation(
  companyId: string,
  reservation: ReservationRecord,
) {
  const packageId = reservation.packageId || reservation.customPackageId;
  if (!packageId) throw new Error("Reserva sem pacote associado.");
  return api.delete(
    `/companies/${companyId}/events/${reservation.eventId}/customers/${reservation.customerId}/package/${packageId}/reservations/${reservation.id}`,
  );
}

export interface PaymentRecord {
  id: string;
  reservationId: string;
  method: "IBAN" | "MULTICAIXA_EXPRESS";
  amount: number;
  proofReference: string | null;
  status: "PENDING" | "CONFIRMED" | "REJECTED";
  validatedBy: string | null;
  validatedAt: string | null;
  createdAt: string;
}

export async function listPayments(
  companyId: string,
  reservations: ReservationRecord[],
) {
  const grouped = await Promise.all(
    reservations.map(async (reservation) => {
      const packageId = reservation.packageId || reservation.customPackageId;
      if (!packageId) return [];
      const { data } = await api.get<PaymentRecord[]>(
        `/companies/${companyId}/events/${reservation.eventId}/customers/${reservation.customerId}/package/${packageId}/reservations/${reservation.id}/payments`,
      );
      return data;
    }),
  );
  return grouped.flat();
}

export function addPayment(
  companyId: string,
  reservation: ReservationRecord,
  input: Pick<PaymentRecord, "method" | "amount" | "proofReference">,
) {
  const packageId = reservation.packageId || reservation.customPackageId;
  if (!packageId) throw new Error("Reserva sem pacote associado.");
  return api
    .post<PaymentRecord>(
      `/companies/${companyId}/events/${reservation.eventId}/customers/${reservation.customerId}/package/${packageId}/reservations/${reservation.id}/payments`,
      input,
    )
    .then(({ data }) => data);
}

export function validatePayment(
  companyId: string,
  reservation: ReservationRecord,
  payment: PaymentRecord,
  validatorId: string,
  action: "confirm" | "reject",
) {
  const packageId = reservation.packageId || reservation.customPackageId;
  if (!packageId) throw new Error("Reserva sem pacote associado.");
  return api
    .patch<PaymentRecord>(
      `/companies/${companyId}/events/${reservation.eventId}/customers/${reservation.customerId}/package/${packageId}/reservations/${reservation.id}/payments/${payment.id}/${action}`,
      undefined,
      { params: { validatorId } },
    )
    .then(({ data }) => data);
}

export interface ReceiptRecord {
  id: string;
  paymentId: string;
  receiptNumber: number;
  amount: number;
  issuedAt: string;
  companyNameSnapshot: string;
  companyTaxIdSnapshot: string;
  companyEmailSnapshot: string | null;
  companyPhoneSnapshot: string | null;
  companyAddressSnapshot: string;
  customerNameSnapshot: string;
  customerPhoneSnapshot: string;
  customerEmailSnapshot: string | null;
  customerAddressSnapshot: string | null;
}

export function issueReceipt(paymentId: string) {
  return api
    .post<ReceiptRecord>(`/payments/${paymentId}/receipt`)
    .then(({ data }) => data);
}

export function listReceipts() {
  return api.get<ReceiptRecord[]>("/receipts").then(({ data }) => data);
}
