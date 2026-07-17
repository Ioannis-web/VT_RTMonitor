import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("./pages/Vehicles", () => () => <div>Vehicles Page</div>);
jest.mock("./pages/DronesPage", () => () => <div>Drones Page</div>);
jest.mock("./pages/MissionsPage", () => () => <div>Missions Page</div>);
jest.mock("./pages/MissionTasksPage", () => () => <div>Mission Tasks Page</div>);
jest.mock("./pages/MissionRouteHistoryPage", () => () => (
  <div>Mission Route History Page</div>
));
jest.mock("./pages/VehicleDroneMapPage", () => () => <div>Fleet Map Page</div>);
jest.mock("./pages/MobileTrackingPage", () => () => (
  <div>Mobile Tracking Page</div>
));
jest.mock("./pages/VehicleRouteHistoryPage", () => () => (
  <div>Vehicle Route History Page</div>
));

const navigateTo = (path) => window.history.pushState({}, "", path);

describe("App", () => {
  test("always renders the sidebar navigation", () => {
    navigateTo("/vehicles");
    render(<App />);

    expect(
      screen.getByRole("navigation", { name: "Κύρια πλοήγηση" })
    ).toBeInTheDocument();
  });

  test("redirects the index route to the vehicles page", () => {
    navigateTo("/");
    render(<App />);

    expect(screen.getByText("Vehicles Page")).toBeInTheDocument();
  });

  test.each([
    ["/drones", "Drones Page"],
    ["/missions", "Missions Page"],
    ["/mission-tasks", "Mission Tasks Page"],
    ["/mission-route-history", "Mission Route History Page"],
    ["/fleet-map", "Fleet Map Page"],
    ["/mobile-tracking", "Mobile Tracking Page"],
    ["/vehicle-route-history", "Vehicle Route History Page"],
  ])("renders the correct page for %s", (path, expectedText) => {
    navigateTo(path);
    render(<App />);

    expect(screen.getByText(expectedText)).toBeInTheDocument();
  });
});
