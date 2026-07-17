import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { supabase } from "../lib/supabaseClient";
import VehiclesPage from "./Vehicles";

jest.mock("../lib/supabaseClient", () => ({
  supabase: {
    from: jest.fn(),
    auth: { getUser: jest.fn() },
  },
}));

let selectResult;
let insertResult;
let deleteResult;
let updateResult;
let userResult;

let orderMock;
let selectMock;
let insertMock;
let eqDeleteMock;
let deleteMock;
let eqUpdateMock;
let updateMock;

beforeEach(() => {
  selectResult = { data: [], error: null };
  insertResult = { error: null };
  deleteResult = { error: null };
  updateResult = { error: null };
  userResult = { data: { user: { id: "user-1" } } };

  orderMock = jest.fn(() => Promise.resolve(selectResult));
  selectMock = jest.fn(() => ({ order: orderMock }));
  insertMock = jest.fn(() => Promise.resolve(insertResult));
  eqDeleteMock = jest.fn(() => Promise.resolve(deleteResult));
  deleteMock = jest.fn(() => ({ eq: eqDeleteMock }));
  eqUpdateMock = jest.fn(() => Promise.resolve(updateResult));
  updateMock = jest.fn(() => ({ eq: eqUpdateMock }));

  supabase.from.mockImplementation(() => ({
    select: selectMock,
    insert: insertMock,
    delete: deleteMock,
    update: updateMock,
  }));
  supabase.auth.getUser.mockImplementation(() => Promise.resolve(userResult));

  window.alert = jest.fn();
  window.confirm = jest.fn();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

const sampleVehicle = {
  id: "veh-1",
  name: "Tractor 1",
  code: "VH-001",
  plate_number: "ABC-1234",
  vehicle_type: "tractor",
  status: "available",
  fuel_percent: 80,
};

describe("VehiclesPage", () => {
  test("fetches vehicles on mount and shows the empty state when there are none", async () => {
    render(<VehiclesPage />);

    expect(await screen.findByText("Δεν υπάρχουν οχήματα.")).toBeInTheDocument();
    expect(supabase.from).toHaveBeenCalledWith("vehicles");
    expect(selectMock).toHaveBeenCalledWith("*");
    expect(orderMock).toHaveBeenCalledWith("created_at", { ascending: false });
  });

  test("renders the fetched vehicles in the table", async () => {
    selectResult = { data: [sampleVehicle], error: null };
    render(<VehiclesPage />);

    expect(await screen.findByText("Tractor 1")).toBeInTheDocument();
    expect(screen.getByText("VH-001")).toBeInTheDocument();
    expect(screen.getByText("ABC-1234")).toBeInTheDocument();
    expect(screen.getByText("80%")).toBeInTheDocument();
  });

  test("shows an error alert when the fetch fails", async () => {
    selectResult = { data: null, error: { message: "boom" } };
    render(<VehiclesPage />);

    await waitFor(() =>
      expect(window.alert).toHaveBeenCalledWith("Σφάλμα φόρτωσης οχημάτων")
    );
  });

  test("blocks submission and warns when the name is empty", async () => {
    render(<VehiclesPage />);
    await screen.findByText("Δεν υπάρχουν οχήματα.");

    await userEvent.click(
      screen.getByRole("button", { name: "Προσθήκη οχήματος" })
    );

    expect(window.alert).toHaveBeenCalledWith("Συμπλήρωσε όνομα οχήματος");
    expect(insertMock).not.toHaveBeenCalled();
  });

  test("inserts a vehicle with a trimmed payload and refetches on success", async () => {
    render(<VehiclesPage />);
    await screen.findByText("Δεν υπάρχουν οχήματα.");

    await userEvent.type(
      screen.getByPlaceholderText("π.χ. Tractor 1"),
      "  New Tractor  "
    );
    await userEvent.type(screen.getByPlaceholderText("80"), "55");

    await userEvent.click(
      screen.getByRole("button", { name: "Προσθήκη οχήματος" })
    );

    await waitFor(() => expect(insertMock).toHaveBeenCalledTimes(1));
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "New Tractor",
        vehicle_type: "tractor",
        fuel_percent: 55,
        created_by: "user-1",
      })
    );
    // one fetch on mount + one after a successful insert
    expect(selectMock).toHaveBeenCalledTimes(2);
  });

  test("deletes a vehicle only after the user confirms", async () => {
    selectResult = { data: [sampleVehicle], error: null };
    render(<VehiclesPage />);
    await screen.findByText("Tractor 1");

    window.confirm.mockReturnValueOnce(false);
    await userEvent.click(screen.getByRole("button", { name: "Διαγραφή" }));
    expect(deleteMock).not.toHaveBeenCalled();

    window.confirm.mockReturnValueOnce(true);
    await userEvent.click(screen.getByRole("button", { name: "Διαγραφή" }));

    await waitFor(() => expect(deleteMock).toHaveBeenCalledTimes(1));
    expect(eqDeleteMock).toHaveBeenCalledWith("id", "veh-1");
  });

  test("alerts when inserting a vehicle fails", async () => {
    insertResult = { error: { message: "insert failed" } };
    render(<VehiclesPage />);
    await screen.findByText("Δεν υπάρχουν οχήματα.");

    await userEvent.type(screen.getByPlaceholderText("π.χ. Tractor 1"), "X");
    await userEvent.click(
      screen.getByRole("button", { name: "Προσθήκη οχήματος" })
    );

    await waitFor(() =>
      expect(window.alert).toHaveBeenCalledWith("Σφάλμα αποθήκευσης οχήματος")
    );
    // failed insert must not trigger a refetch
    expect(selectMock).toHaveBeenCalledTimes(1);
  });

  test("alerts when deleting a vehicle fails", async () => {
    deleteResult = { error: { message: "delete failed" } };
    selectResult = { data: [sampleVehicle], error: null };
    render(<VehiclesPage />);
    await screen.findByText("Tractor 1");

    window.confirm.mockReturnValueOnce(true);
    await userEvent.click(screen.getByRole("button", { name: "Διαγραφή" }));

    await waitFor(() =>
      expect(window.alert).toHaveBeenCalledWith("Σφάλμα διαγραφής οχήματος")
    );
  });

  test("alerts when updating a vehicle status fails", async () => {
    updateResult = { error: { message: "update failed" } };
    selectResult = { data: [sampleVehicle], error: null };
    render(<VehiclesPage />);
    const row = (await screen.findByText("Tractor 1")).closest("tr");

    await userEvent.selectOptions(
      within(row).getByRole("combobox"),
      "offline"
    );

    await waitFor(() =>
      expect(window.alert).toHaveBeenCalledWith("Σφάλμα αλλαγής κατάστασης")
    );
  });

  test("updates a vehicle status through the row dropdown", async () => {
    selectResult = { data: [sampleVehicle], error: null };
    render(<VehiclesPage />);
    const row = (await screen.findByText("Tractor 1")).closest("tr");

    await userEvent.selectOptions(within(row).getByRole("combobox"), "maintenance");

    await waitFor(() => expect(updateMock).toHaveBeenCalledTimes(1));
    expect(updateMock).toHaveBeenCalledWith({ status: "maintenance" });
    expect(eqUpdateMock).toHaveBeenCalledWith("id", "veh-1");
  });
});
