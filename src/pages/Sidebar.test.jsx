import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Sidebar from "./Sidebar";

const renderSidebar = (initialPath = "/vehicles") =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Sidebar />
    </MemoryRouter>
  );

const NAV_LINKS = [
  ["Οχήματα", "/vehicles"],
  ["Drones", "/drones"],
  ["Αποστολές", "/missions"],
  ["Βήματα Αποστολών", "/mission-tasks"],
  ["Χάρτης Στόλου", "/fleet-map"],
  ["Mobile GPS", "/mobile-tracking"],
  ["Ιστορικό Διαδρομής", "/vehicle-route-history"],
  ["Διαδρομή Αποστολής", "/mission-route-history"],
];

describe("Sidebar", () => {
  test("renders the branding logo linking to the vehicles route", () => {
    renderSidebar();

    const logo = screen.getByAltText("VisionTerra");
    expect(logo).toBeInTheDocument();
    expect(logo.closest("a")).toHaveAttribute("href", "/vehicles");
  });

  test.each(NAV_LINKS)(
    "renders the %s navigation link pointing to %s",
    (label, href) => {
      renderSidebar();

      const link = screen.getByRole("link", { name: label });
      expect(link).toHaveAttribute("href", href);
    }
  );

  test("marks the link for the active route and leaves the others inactive", () => {
    renderSidebar("/drones");

    expect(screen.getByRole("link", { name: "Drones" })).toHaveClass(
      "active-menu-link"
    );
    expect(screen.getByRole("link", { name: "Οχήματα" })).toHaveClass(
      "menu-link"
    );
  });
});
